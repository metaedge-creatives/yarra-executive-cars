// Server-only Stripe helpers. Keys live in gateway_secrets (no client access).
export async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export type Gateway = { enabled: boolean; mode: string; secret_key: string | null; webhook_secret: string | null };

export async function loadStripe(): Promise<Gateway | null> {
  const db = await admin();
  const [{ data: g }, { data: s }] = await Promise.all([
    db.from("payment_gateways").select("enabled,mode").eq("provider", "stripe").maybeSingle(),
    db.from("gateway_secrets").select("secret_key,webhook_secret").eq("provider", "stripe").maybeSingle(),
  ]);
  if (!g && !s) return null;
  return { enabled: !!g?.enabled, mode: g?.mode ?? "test", secret_key: s?.secret_key ?? null, webhook_secret: s?.webhook_secret ?? null };
}

export async function testStripe(key: string) {
  const r = await fetch("https://api.stripe.com/v1/balance", { headers: { Authorization: `Bearer ${key}` } });
  if (!r.ok) throw new Error(`Stripe rejected the key (${r.status}). Check you copied the full secret key.`);
  return key.startsWith("sk_live_") ? "Stripe connected in live mode." : "Stripe connected in test mode.";
}

export async function createCheckout(key: string, o: { bookingId: string; label: string; amount: number; origin: string; email?: string | null }) {
  const body = new URLSearchParams({
    mode: "payment",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "aud",
    "line_items[0][price_data][unit_amount]": String(Math.round(o.amount * 100)),
    "line_items[0][price_data][product_data][name]": o.label,
    "metadata[booking_id]": o.bookingId,
    success_url: `${o.origin}/?paid=1`,
    cancel_url: `${o.origin}/`,
  });
  if (o.email) body.set("customer_email", o.email);
  const r = await fetch("https://api.stripe.com/v1/checkout/sessions", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" }, body });
  const j = (await r.json()) as { id?: string; url?: string; error?: { message: string } };
  if (!r.ok || !j.id || !j.url) { console.error("Stripe checkout failed", r.status, j.error?.message); throw new Error(j.error?.message ?? "Stripe could not create the payment page."); }
  return { id: j.id, url: j.url };
}

async function hmac(key: string, msg: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(msg)));
}
function safeEq(a: string, b: string) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }

export async function verifyStripe(secret: string, header: string, body: string) {
  const t = header.split(",").find((p) => p.startsWith("t="))?.slice(2);
  const sigs = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - Number(t)) > 600) return false;
  const hex = [...(await hmac(secret, `${t}.${body}`))].map((b) => b.toString(16).padStart(2, "0")).join("");
  return sigs.some((s) => safeEq(s, hex));
}

/** Record a card payment once and mark the booking (and invoice, if any) paid. */
export async function settleLink(externalId: string, amount: number, reference: string) {
  const db = await admin();
  const { data: link } = await db.from("payment_links").select("*").eq("provider", "stripe").eq("external_id", externalId).maybeSingle();
  if (!link || link.paid) return;
  await db.from("payment_links").update({ paid: true, paid_at: new Date().toISOString() }).eq("id", link.id);
  const today = new Date().toISOString().slice(0, 10);
  const { data: pay } = await db.from("payments").insert({ invoice_id: link.invoice_id, booking_id: link.booking_id, amount, method: "card", reference, paid_at: today, notes: "Paid online by card (Stripe)" }).select("id").single();
  if (link.booking_id) await db.from("bookings").update({ payment_status: "paid", payment_method: "card" }).eq("id", link.booking_id);
  if (link.invoice_id) {
    const { data: inv } = await db.from("invoices").select("total").eq("id", link.invoice_id).maybeSingle();
    const { data: all } = await db.from("payments").select("amount").eq("invoice_id", link.invoice_id);
    const paid = (all ?? []).reduce((a, p) => a + Number(p.amount), 0);
    if (inv && paid >= Number(inv.total) - 0.01) await db.from("invoices").update({ status: "paid", paid_at: today }).eq("id", link.invoice_id);
  }
  if (pay) { try { const { paymentEmails } = await import("./notify.server"); await paymentEmails(pay.id); } catch (e) { console.error("payment emails", e); } }
}
