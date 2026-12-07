import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PAYMENT_LABELS } from "./payment-methods";

type Ctx = { supabase: { rpc: (f: string, a: Record<string, unknown>) => PromiseLike<{ data: unknown }> }; userId: string };
const mask = (v: string | null | undefined) => (v ? "Configured" : "");
async function ownerOnly(c: Ctx) {
  const { data } = await c.supabase.rpc("has_role", { _user_id: c.userId, _role: "admin" });
  if (!data) throw new Error("Only the owner can manage integrations.");
}

export const getIntegrations = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await ownerOnly(context as unknown as Ctx);
  const m = await import("./payments.server");
  const db = await m.admin();
  const g = await m.loadStripe();
  const { data: maps } = await db.from("gateway_secrets").select("secret_key").eq("provider", "google_maps").maybeSingle();
  return { stripe: { enabled: !!g?.enabled, mode: g?.mode ?? "test", secret_hint: mask(g?.secret_key), publishable_hint: mask(g?.publishable_key), webhook_hint: mask(g?.webhook_secret) }, maps_hint: maps?.secret_key ? mask(maps.secret_key) : (process.env["GOOGLE_API_KEY"] ? "connected" : mask(undefined)) };
});

export const saveStripe = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ enabled: z.boolean(), secret_key: z.string().trim().max(500), publishable_key: z.string().trim().max(500), webhook_secret: z.string().trim().max(500) }).parse(d))
  .handler(async ({ data, context }) => {
    await ownerOnly(context as unknown as Ctx);
    const m = await import("./payments.server");
    const db = await m.admin();
    if (data.secret_key && !/^(sk|rk)_(test|live)_/.test(data.secret_key)) return { ok: false as const, message: "That doesn't look like a Stripe secret key (it starts with sk_test_ or sk_live_)." };
    if (data.publishable_key && !/^pk_(test|live)_/.test(data.publishable_key)) return { ok: false as const, message: "That doesn't look like a Stripe publishable key (it starts with pk_test_ or pk_live_)." };
    if (data.webhook_secret && !data.webhook_secret.startsWith("whsec_")) return { ok: false as const, message: "The webhook signing secret starts with whsec_." };
    const cur = await m.loadStripe();
    const key = data.secret_key || cur?.secret_key || "";
    const publishableKey = data.publishable_key || cur?.publishable_key || "";
    const webhookSecret = data.webhook_secret || cur?.webhook_secret || "";
    if (data.enabled && (!key || !publishableKey || !webhookSecret)) return { ok: false as const, message: "Enter the secret key, publishable key and webhook signing secret to connect Stripe." };
    let message = "Saved.";
    if (data.secret_key) { try { message = await m.testStripe(data.secret_key); } catch (e) { return { ok: false as const, message: (e as Error).message }; } }
    const secretRow: Record<string, unknown> = { provider: "stripe", updated_at: new Date().toISOString() };
    if (data.secret_key) secretRow["secret_key"] = data.secret_key;
    if (data.publishable_key) secretRow["publishable_key"] = data.publishable_key;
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
    const saved = !data.key ? await db.from("gateway_secrets").delete().eq("provider","google_maps") : await db.from("gateway_secrets").upsert({provider:"google_maps",secret_key:data.key,updated_at:new Date().toISOString()});
    if(saved.error) throw saved.error;
    return { ok: true as const, message: data.key ? "Google Maps key saved." : "Google Maps key removed." };
  });

/** Prepare an unpaid invoice for the chosen method, or a secure card checkout. */
export const bookingPayment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ bookingId: z.string().uuid(), method: z.enum(["cash", "card", "payid", "eft", "cabcharge"]), amount: z.number().positive().max(100000), origin: z.string().url() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: ok } = await (context as unknown as Ctx).supabase.rpc("has_module", { _user_id: context.userId, _module: "bookings" });
    if (!ok) return { ok: false as const, error: "No access to bookings." };
    const m = await import("./payments.server"); const db = await m.admin();
    const { data: b } = await db.from("bookings").select("*").eq("id", data.bookingId).maybeSingle();
    if (!b) return { ok: false as const, error: "Booking not found." };
    const ref = "YE-" + b.id.replace(/-/g, "").slice(0, 8).toUpperCase();
    const g = await m.loadStripe();
    if (data.method === "card" && (!g?.secret_key || !g.enabled)) return { ok: false as const, error: "Card payments are off. Add your Stripe keys in Online payments first." };
    try {
      const { data: invoiceId, error } = await db.rpc("prepare_booking_invoice", { bid: b.id, charge: data.amount, payment_method_value: data.method });
      if (error || !invoiceId) throw error ?? new Error("Invoice could not be prepared.");
      if (data.method !== "card") {
        const { invoiceEmail } = await import("./document-email.server");
        const email = await invoiceEmail(invoiceId, PAYMENT_LABELS[data.method]);
        return { ok: true as const, url: null, invoiceId, emailWarning: email.lastError || null };
      }
      if (!g?.secret_key) throw new Error("Stripe is not configured.");
      const s = await m.createCheckout(g.secret_key, { bookingId: b.id, label: `Booking ${ref}`, amount: data.amount, origin: data.origin, email: b.email });
      const saved = await db.from("payment_links").insert({ provider: "stripe", external_id: s.id, booking_id: b.id, invoice_id: invoiceId, amount: data.amount, url: s.url });
      if (saved.error) throw saved.error;
      const n = await import("./notify.server");
      const { data: inv } = await db.from("invoices").select("number").eq("id", invoiceId).maybeSingle();
      const amount = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(data.amount);
      const mail = await n.sendEvent("payment_link", b.email, { ...n.bookingData(b as never), number: inv?.number ?? ref, amount, pay_url: s.url, provider: "Stripe" }, s.id);
      return { ok: true as const, url: s.url, invoiceId, emailWarning: mail.sent ? null : (mail.lastError || "Payment link email was not sent.") };
    } catch (e) { return { ok: false as const, error: (e as Error).message }; }
  });

/** Confirm money received by cash, PayID, EFT or Cab Charge and mark the booking paid. */
export const collectBookingPayment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ bookingId: z.string().uuid(), amount: z.number().positive().max(100000), method: z.enum(["cash", "payid", "eft", "cabcharge"]).default("cash") }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: allowed } = await context.supabase.rpc("has_module", { _user_id: context.userId, _module: "bookings" });
    if (!allowed) throw new Error("No booking access.");
    const { data: id, error } = await context.supabase.rpc("collect_booking_payment", { bid: data.bookingId, charge: data.amount, method_value: data.method });
    if (error || !id) throw error ?? new Error(`${PAYMENT_LABELS[data.method]} could not be recorded.`);
    const { paymentEmails } = await import("./notify.server");
    const email = await paymentEmails(id);
    return { ok: true, emailWarning: email?.lastError || null };
  });

const adminBookingSchema = z.object({
  name: z.string().trim().min(1).max(100), email: z.string().trim().email().max(255), phone: z.string().trim().max(30),
  pickup: z.string().trim().min(3).max(250), dropoff: z.string().trim().max(250), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  journey: z.enum(["One way", "Return", "Hourly"]), vehicle: z.string().trim().min(1).max(60), vehicleModel: z.string().trim().max(100), passengers: z.coerce.number().int().min(1).max(16),
  fare: z.number().positive().max(100000).optional(), notes: z.string().trim().max(2000),
});
/** Owner-created custom booking; payment link or cash invoice is then sent from the booking page. */
export const createAdminBooking = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(d => adminBookingSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { data: allowed } = await context.supabase.rpc("has_module", { _user_id: context.userId, _module: "bookings" });
    if (!allowed) throw new Error("No booking access.");
    const { data: row, error } = await context.supabase.from("bookings").insert({
      status: "confirmed", name: data.name, email: data.email, phone: data.phone || null, pickup: data.pickup, dropoff: data.dropoff || null,
      pickup_date: data.date, pickup_time: data.time, journey: data.journey, service: data.journey, vehicle: data.vehicle, passengers: String(data.passengers),
      fare: data.fare ?? null, notes: data.notes || null,
      details: { requestType: "Custom booking by team", name: data.name, email: data.email, phone: data.phone, pickup: data.pickup, destination: data.dropoff, date: data.date, time: data.time, journey: data.journey, vehicle: data.vehicle, vehicleModel: data.vehicleModel, passengers: data.passengers, notes: data.notes },
    }).select("id").single();
    if (error || !row) throw new Error(error?.message ?? "Booking could not be created.");
    return { id: row.id };
  });
