import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type Ctx = { supabase: { rpc: (f: string, a: Record<string, unknown>) => PromiseLike<{ data: unknown }> }; userId: string };
const mask = (v: string | null | undefined) => (v ? `••••${v.slice(-4)}` : "");
async function ownerOnly(c: Ctx) {
  const { data } = await c.supabase.rpc("has_role", { _user_id: c.userId, _role: "admin" });
  if (!data) throw new Error("Only the owner can manage integrations.");
}

export const getIntegrations = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await ownerOnly(context as unknown as Ctx);
  const m = await import("./payments.server");
  const db = await m.admin();
  const g = await m.loadStripe();
  const { data: maps } = await db.from("site_content").select("value").eq("key", "google_maps_browser_key").maybeSingle();
  return { stripe: { enabled: !!g?.enabled, mode: g?.mode ?? "test", secret_hint: mask(g?.secret_key), webhook_hint: mask(g?.webhook_secret) }, maps_hint: mask(maps?.value) };
});

export const saveStripe = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ enabled: z.boolean(), secret_key: z.string().trim().max(500), webhook_secret: z.string().trim().max(500) }).parse(d))
  .handler(async ({ data, context }) => {
    await ownerOnly(context as unknown as Ctx);
    const m = await import("./payments.server");
    const db = await m.admin();
    if (data.secret_key && !/^(sk|rk)_(test|live)_/.test(data.secret_key)) return { ok: false as const, message: "That doesn't look like a Stripe secret key (it starts with sk_test_ or sk_live_)." };
    if (data.webhook_secret && !data.webhook_secret.startsWith("whsec_")) return { ok: false as const, message: "The webhook signing secret starts with whsec_." };
    const cur = await m.loadStripe();
    const key = data.secret_key || cur?.secret_key || "";
    let message = "Saved.";
    if (data.secret_key) { try { message = await m.testStripe(data.secret_key); } catch (e) { return { ok: false as const, message: (e as Error).message }; } }
    const secretRow: Record<string, unknown> = { provider: "stripe", updated_at: new Date().toISOString() };
    if (data.secret_key) secretRow["secret_key"] = data.secret_key;
    if (data.webhook_secret) secretRow["webhook_secret"] = data.webhook_secret;
    await db.from("gateway_secrets").upsert(secretRow as never);
    await db.from("payment_gateways").upsert({ provider: "stripe", enabled: data.enabled && !!key, mode: key.startsWith("sk_live_") || key.startsWith("rk_live_") ? "live" : "test", updated_at: new Date().toISOString() } as never);
    return { ok: true as const, message };
  });

export const removeStripe = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await ownerOnly(context as unknown as Ctx);
  const m = await import("./payments.server"); const db = await m.admin();
  await db.from("gateway_secrets").delete().eq("provider", "stripe");
  await db.from("payment_gateways").delete().eq("provider", "stripe");
  return { ok: true };
});

export const saveMapsKey = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ key: z.string().trim().max(200) }).parse(d))
  .handler(async ({ data, context }) => {
    await ownerOnly(context as unknown as Ctx);
    if (data.key && !data.key.startsWith("AIza")) return { ok: false as const, message: "Google Maps keys start with AIza." };
    const m = await import("./payments.server"); const db = await m.admin();
    if (!data.key) await db.from("site_content").delete().eq("key", "google_maps_browser_key");
    else await db.from("site_content").upsert({ key: "google_maps_browser_key", value: data.key, updated_at: new Date().toISOString() });
    return { ok: true as const, message: data.key ? "Google Maps key saved." : "Google Maps key removed." };
  });

/** Take payment for a booking: cash records it now, card opens a Stripe checkout page. */
export const bookingPayment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ bookingId: z.string().uuid(), method: z.enum(["cash", "card"]), amount: z.number().positive().max(100000), origin: z.string().url() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: ok } = await (context as unknown as Ctx).supabase.rpc("has_module", { _user_id: context.userId, _module: "bookings" });
    if (!ok) return { ok: false as const, error: "No access to bookings." };
    const m = await import("./payments.server"); const db = await m.admin();
    const { data: b } = await db.from("bookings").select("id,name,email").eq("id", data.bookingId).maybeSingle();
    if (!b) return { ok: false as const, error: "Booking not found." };
    const ref = "YE-" + b.id.replace(/-/g, "").slice(0, 8).toUpperCase();
    if (data.method === "cash") {
      const { data: pay, error } = await db.from("payments").insert({ booking_id: b.id, amount: data.amount, method: "cash", paid_at: new Date().toISOString().slice(0, 10), notes: `Cash for booking ${ref}` }).select("id").single();
      if (error) return { ok: false as const, error: error.message };
      await db.from("bookings").update({ payment_method: "cash", payment_status: "paid" }).eq("id", b.id);
      if (pay) { try { const { paymentEmails } = await import("./notify.server"); await paymentEmails(pay.id); } catch (e) { console.error(e); } }
      return { ok: true as const, url: null };
    }
    const g = await m.loadStripe();
    if (!g?.secret_key || !g.enabled) return { ok: false as const, error: "Card payments are off. Add your Stripe keys in Online payments first." };
    try {
      const s = await m.createCheckout(g.secret_key, { bookingId: b.id, label: `Booking ${ref}`, amount: data.amount, origin: data.origin, email: b.email });
      await db.from("payment_links").insert({ provider: "stripe", external_id: s.id, booking_id: b.id, amount: data.amount, url: s.url });
      await db.from("bookings").update({ payment_method: "card", payment_status: "awaiting card" }).eq("id", b.id);
      return { ok: true as const, url: s.url };
    } catch (e) { return { ok: false as const, error: (e as Error).message }; }
  });
