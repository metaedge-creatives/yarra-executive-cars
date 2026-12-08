// Automatic notification emails: picks the template chosen in Email center → Notifications,
// fills in the details, sends through Resend and records every attempt in the email log.
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { sendViaResend } from "./email-provider.server";
import { NOTIFICATION_EVENTS, fill, parseDesign, renderBlocks, resolveRecipients, RECIPIENT_DEFAULTS, splitEmails, type NotifSettings } from "./email-design";
import { BUILTINS } from "./email-builtins";
import { bookingDetailTags } from "./booking-tags";

const aud = (n: unknown) => (n === null || n === undefined || n === "" ? "-" : "$" + Number(n).toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

export async function logEmail(event: string, to: string, subject: string, error?: string, ref?: string) {
  await supabaseAdmin.from("email_log").insert({ event, to_email: to, subject: subject.slice(0, 300), status: error ? "failed" : "sent", error: error?.slice(0, 500) ?? null, ref: ref ?? null });
}

export { RECIPIENT_DEFAULTS };

/** The two staff lists: main (every notification) and booking-only. */
export async function staffLists() {
  const { data } = await supabaseAdmin.from("site_content").select("key,value").in("key", ["notify_form_emails", "notify_booking_emails"]);
  const get = (k: "notify_form_emails" | "notify_booking_emails") => splitEmails(data?.find((r) => r.key === k)?.value ?? RECIPIENT_DEFAULTS[k]);
  return { main: get("notify_form_emails"), booking: get("notify_booking_emails") };
}

/** Admin recipients for an event key (respects per-notification custom lists). */
export async function adminEmails(key = "chat_started") {
  const st = (await settings())[key];
  return resolveRecipients(key, await staffLists(), st?.recipients).list;
}

async function settings(): Promise<NotifSettings> {
  const { data } = await supabaseAdmin.from("site_content").select("value").eq("key", "email_notifications").maybeSingle();
  try { return JSON.parse(data?.value || "{}"); } catch { return {}; }
}

/** Send one notification event. `to` = "admin" sends to the admin notification addresses. Never throws. */
export async function sendEvent(key: string, to: string | "admin", data: Record<string, string>, ref?: string, opts: { force?: boolean; cc?: string[]; attachments?: { filename: string; content: string }[] } = {}) {
  let sent = 0, failed = 0, lastError = "";
  try {
    const ev = NOTIFICATION_EVENTS.find((e) => e.key === key);
    if (!ev) return { sent, failed, lastError: "Unknown email" };
    const st = (await settings())[key];
    if (st && st.on === false) return { sent, failed, lastError: "This email is switched off in Email center" };
    let subject = BUILTINS[ev.template]?.subject ?? ev.title;
    let design = BUILTINS[ev.template]?.design();
    const q = supabaseAdmin.from("email_templates").select("subject,body");
    const { data: tpl } = st?.templateId ? await q.eq("id", st.templateId).maybeSingle() : await q.eq("name", ev.template).maybeSingle();
    if (tpl) { subject = tpl.subject || subject; design = parseDesign(tpl.body); }
    if (!design) return { sent, failed, lastError: "Template missing" };
    const html = renderBlocks(design, data).replace(/(\(Excl\. GST\)\s*)+/gi, "(Excl. GST) ");
    const subj = fill(subject, data);
    const r = resolveRecipients(key, await staffLists(), st?.recipients);
    const list = [...new Set([...(to === "admin" ? [] : [to.toLowerCase()]), ...r.list, ...(opts.cc ?? [])])].filter((x) => x.includes("@"));
    for (const addr of list) {
      if(ref&&!opts.force){const {data:done,error}=await supabaseAdmin.from("email_log").select("id").eq("event",key).eq("ref",ref).eq("to_email",addr).eq("status","sent").limit(1);if(error)throw error;if(done?.length)continue;}
      try { await sendViaResend({ to: addr, subject: subj, html, ...(opts.attachments ? { attachments: opts.attachments } : {}) }); await logEmail(key, addr, subj, undefined, ref); sent++; }
      catch (e) { lastError = (e as Error).message; await logEmail(key, addr, subj, lastError, ref); failed++; }
    }
  } catch (e) { console.error("sendEvent failed", key, e); lastError = (e as Error).message; }
  return { sent, failed, lastError };
}

type Booking = { id: string; name: string; email: string; phone: string | null; pickup: string | null; dropoff: string | null; pickup_date: string | null; pickup_time: string | null; vehicle: string | null; passengers: string | null; fare: number | null; status?: string; details?: unknown; booking_number?: string | null };
export const bookingData = (b: Booking): Record<string, string> => ({
  ...bookingDetailTags(b.details),
  booking_number: b.booking_number || "YE-" + b.id.replace(/-/g, "").slice(0, 8).toUpperCase(), name: b.name, email: b.email, phone: b.phone ?? "-", pickup: b.pickup ?? "-", dropoff: b.dropoff ?? "-",
  date: [b.pickup_date, b.pickup_time].filter(Boolean).join(" ") || "-", vehicle: b.vehicle ?? "-", passengers: b.passengers ?? "-",
  fare: b.fare ? `${aud(b.fare)} (Excl. GST)` : "To be confirmed", chauffeur: "Your Yarra chauffeur", status: b.status ?? "",
});

/** Emails for a payment (receipt to customer, alert to admin). */
export async function paymentEmails(paymentId: string) {
  const { data: p } = await supabaseAdmin.from("payments").select("*").eq("id", paymentId).maybeSingle();
  if (!p) return;
  const { data: inv } = p.invoice_id ? await supabaseAdmin.from("invoices").select("*").eq("id", p.invoice_id).maybeSingle() : { data: null };
  const { data: bk } = !inv && p.booking_id ? await supabaseAdmin.from("bookings").select("id,name,email").eq("id", p.booking_id).maybeSingle() : { data: null };
  const d = { name: inv?.customer_name ?? bk?.name ?? "Customer", amount: aud(p.amount), number: inv?.number ?? (bk ? "YE-" + bk.id.replace(/-/g, "").slice(0, 8).toUpperCase() : "-"), method: p.method, receipt: p.receipt_number ?? "-" };
  const to = inv?.customer_email ?? bk?.email;
  const documentInvoice = inv ?? (bk ? {id:"",created_at:"",kind:"invoice",number:d.number,booking_id:bk.id,customer_name:bk.name,customer_email:bk.email,items:[{description:"Chauffeur booking payment",qty:1,price:p.amount}],gst_percent:0,subtotal:p.amount,total:p.amount,status:"paid",issued_at:p.paid_at,due_at:null,notes:null,discount:0,sent_at:null,paid_at:p.paid_at,admin_fee_percent:0} : null);
  const attachments = documentInvoice ? [await (await import("./document-email.server")).receiptAttachment(p,documentInvoice)] : undefined;
  const result = to ? await sendEvent("payment_receipt", to, d, p.id, attachments ? { attachments } : {}) : {sent:0,failed:0,lastError:"No customer email saved."};
  await sendEvent("payment_admin", "admin", d, p.id);
  return result;
}
