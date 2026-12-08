import { payeeDetailsText } from "@/lib/payment-instructions";
import { supabase } from "@/integrations/supabase/client";
import type { Company, Invoice, Payment } from "@/lib/admin-data";
import { invoicePdf, receiptPdf, pdfBase64, docEmailHtml, prepareInvoicePdf } from "@/lib/pdf";
import { deliverFile } from "@/lib/file-download";

export type Item = { description: string; qty: number; price: number };
export const money2 = (n: number | string | null | undefined) => "$" + Number(n ?? 0).toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function displayStatus(i: Invoice) {
  if (i.status === "sent" && i.due_at && i.due_at < new Date().toISOString().slice(0, 10)) return "overdue";
  return i.status;
}

export const paidFor = (id: string, payments: Payment[]) => payments.filter((p) => p.invoice_id === id).reduce((s, p) => s + Number(p.amount), 0);

export function nextNumber(prefix: string, existing: { number: string | null }[], start = 1001) {
  let max = start - 1;
  for (const e of existing) {
    const n = e.number ?? "";
    if (!n.startsWith(prefix)) continue;
    const v = parseInt(n.slice(prefix.length), 10);
    if (!Number.isNaN(v) && v > max) max = v;
  }
  return `${prefix}${max + 1}`;
}

export async function downloadInvoice(inv: Invoice, company: Company | null | undefined, paid: number) {
  await deliverFile(await prepareInvoicePdf(inv, company, paid), `${inv.number}.pdf`);
}

type Sender = (a: { data: { to: string; subject: string; html: string; filename: string; pdfBase64: string } }) => Promise<{ ok: boolean; error?: string }>;

export async function emailInvoice(send: Sender, inv: Invoice, company: Company | null | undefined, paid: number, opts?: { to?: string; message?: string }) {
  const to = opts?.to || inv.customer_email;
  if (!to) return { ok: false, error: `${inv.number} has no customer email.` };
  const doc = await invoicePdf(inv, company, paid);
  const isQuote = inv.kind === "quote";
  const html = docEmailHtml({
    name: inv.customer_name, company: company?.company_name,
    heading: isQuote ? `Your quote ${inv.number}` : `Invoice ${inv.number}`,
    body: opts?.message || (isQuote ? "Thank you for your enquiry. Please find your quote attached." : `Please find your invoice attached.${inv.due_at ? ` Payment is due by ${inv.due_at}.` : ""}`),
    amount: `${money2(isQuote ? inv.total : Math.max(0, Number(inv.total) - paid))} AUD`,
    quote: isQuote,
    pay: payeeDetailsText(company),
  });
  const r = await send({ data: { to, subject: `${isQuote ? "Quote" : "Invoice"} ${inv.number} from ${company?.company_name || "Yarra Executive Cars"}`, html, filename: `${inv.number}.pdf`, pdfBase64: pdfBase64(doc) } });
  if (r.ok && inv.status === "draft") await supabase.from("invoices").update({ status: "sent", sent_at: new Date().toISOString() }).eq("id", inv.id);
  else if (r.ok) await supabase.from("invoices").update({ sent_at: new Date().toISOString() }).eq("id", inv.id);
  return r;
}

export async function emailReceipt(send: Sender, p: Payment, inv: Invoice | undefined, company: Company | null | undefined, to?: string) {
  const email = to || inv?.customer_email;
  if (!email) return { ok: false, error: "No customer email for this payment." };
  const doc = await receiptPdf(p, inv, company);
  const html = docEmailHtml({ name: inv?.customer_name ?? "there", company: company?.company_name, heading: `Payment received`, body: `Thank you, we've received your payment${inv ? ` for invoice ${inv.number}` : ""}. Your receipt is attached.`, amount: `${money2(p.amount)} AUD` });
  return send({ data: { to: email, subject: `Receipt ${p.receipt_number ?? ""} from ${company?.company_name || "Yarra Executive Cars"}`.replace("  ", " "), html, filename: `${p.receipt_number || "receipt"}.pdf`, pdfBase64: pdfBase64(doc) } });
}

export async function recordPayment(opts: { invoice?: Invoice | undefined; amount: number; method: string; reference?: string; date?: string; notes?: string; payments: Payment[] }) {
  const rn = nextNumber("RC-", opts.payments.map((p) => ({ number: p.receipt_number })));
  const date = opts.date || new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase.from("payments").insert({ invoice_id: opts.invoice?.id ?? null, booking_id: opts.invoice?.booking_id ?? null, amount: opts.amount, method: opts.method, reference: opts.reference || null, paid_at: date, receipt_number: rn, notes: opts.notes || null }).select("*").single();
  if (error) throw error;
  void import("@/lib/notify.functions").then((m) => m.notifyPayment({ data: { id: data.id } })).catch(() => {});
  if (opts.invoice) {
    const paid = paidFor(opts.invoice.id, opts.payments) + opts.amount;
    if (paid >= Number(opts.invoice.total) - 0.01) {
      const saved=await supabase.from("invoices").update({ status: "paid", paid_at: date }).eq("id", opts.invoice.id);
      if(saved.error) throw saved.error;
      if(opts.invoice.booking_id){const b=await supabase.from("bookings").update({payment_status:"paid",payment_method:opts.method}).eq("id",opts.invoice.booking_id);if(b.error)throw b.error;}
    }
  }
  return data;
}

export async function markPaid(inv: Invoice, payments: Payment[], method = "bank transfer") {
  const bal = Number(inv.total) - paidFor(inv.id, payments);
  if (bal > 0.009) return recordPayment({ invoice: inv, amount: +bal.toFixed(2), method, payments });
  await supabase.from("invoices").update({ status: "paid", paid_at: new Date().toISOString().slice(0, 10) }).eq("id", inv.id);
  return null;
}

/** Invoice totals: GST and admin fee are each charged on the subtotal (after discount). */
export function invoiceTotals(gross: number, discount: number, gstPercent: number, adminFeePercent: number) {
  const subtotal = Math.max(0, gross - discount);
  const gst = +(subtotal * gstPercent / 100).toFixed(2);
  const adminFee = +(subtotal * adminFeePercent / 100).toFixed(2);
  return { subtotal: +subtotal.toFixed(2), gst, adminFee, total: +(subtotal + gst + adminFee).toFixed(2) };
}
