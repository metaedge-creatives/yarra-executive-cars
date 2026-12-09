import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { payidStatusLabel } from "@/lib/payid";
import { estimateFare } from "@/lib/fare.functions";
import { Link } from "@tanstack/react-router";
import { useInvoices, useCompany } from "@/lib/admin-data";
import { prepareInvoicePdf } from "@/lib/pdf";
import { useServerFn } from "@tanstack/react-start";
import { Banknote, CreditCard, Copy, ExternalLink, CheckCircle2, Smartphone, ArrowLeftRight, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { bookingPayment, collectBookingPayment } from "@/lib/payments.functions";
import { PAYMENT_METHODS, PAYMENT_LABELS, paymentMethodLabel, paymentStatusLabel, type PaymentMethod } from "@/lib/payment-methods";
import type { Booking } from "@/lib/admin-data";

const METHOD_ICONS = { card: CreditCard, cash: Banknote, payid: Smartphone, eft: ArrowLeftRight, cabcharge: ReceiptText } as const;

export function BookingPayment({ booking, onDone }: { booking: Booking; onDone: (patch: Partial<Booking>) => void }) {
  const pay = useServerFn(bookingPayment);
  const collect = useServerFn(collectBookingPayment);
  const invoices = useInvoices().data ?? [];
  const company = useCompany().data;
  const invoice = invoices.find(i => i.booking_id === booking.id && i.kind === "invoice" && i.status !== "void");
  const [invoiceId, setInvoiceId] = useState("");
  const [emailWarning,setEmailWarning]=useState("");
  const stored = (booking.payment_method ?? "") as PaymentMethod;
  const [method, setMethod] = useState<PaymentMethod>(PAYMENT_METHODS.some(m => m.value === stored) ? stored : "cash");
  const [amount, setAmount] = useState(booking.fare ? String(booking.fare) : (() => { const d = booking.details as { estimatedFare?: unknown } | null; return typeof d?.estimatedFare === "number" ? String(d.estimatedFare) : ""; })());
  const [url, setUrl] = useState(""); const [busy, setBusy] = useState(false);
  const paid = booking.payment_status === "paid";
  const payid = useQuery({ queryKey: ["admin", "payid_payments", "booking", booking.id], queryFn: async () => (await supabase.from("payid_payments").select("status,receipt_path").eq("booking_id", booking.id).maybeSingle()).data }).data;
  const estimate = useServerFn(estimateFare);
  useEffect(() => {
    if (amount || invoice || paid) return;
    const d = (booking.details ?? {}) as Record<string, unknown>;
    const pickup = String(d["pickup"] ?? booking.pickup ?? ""); const destination = String(d["destination"] ?? booking.dropoff ?? "");
    const vehicle = String(d["vehicle"] ?? booking.vehicle ?? ""); const journey = String(d["journey"] ?? booking.journey ?? "");
    const customModel = String(d["customModel"] ?? "").trim();
    if (pickup.length < 3 || !vehicle || vehicle === "People Mover" || customModel) return;
    let live = true;
    estimate({ data: { pickup, destination, vehicle, vehicleModel: d["vehicleModel"] ? String(d["vehicleModel"]) : undefined, customModel, isReturn: journey === "Return", stops: typeof d["stops"] === "string" ? d["stops"] : undefined, ...(journey === "Hourly" ? { hours: Number(d["hours"]) || 2 } : {}) } as never })
      .then(r => { if (live && r?.fare) setAmount(String(r.fare)); }).catch(() => {});
    return () => { live = false; };
  }, [booking.id]); // eslint-disable-line react-hooks/exhaustive-deps
  async function go() {
    const n = invoice ? Number(invoice.total) : Number(amount);
    if (!(n > 0)) { toast.error("Enter the amount to charge."); return; }
    setBusy(true);
    try {
      const r = await pay({ data: { bookingId: booking.id, method, amount: n, origin: window.location.origin } });
      if (!r.ok) { toast.error(r.error); return; }
      if (r.url) { setUrl(r.url); toast.success("Secure payment link created and emailed to the customer"); onDone({ payment_method: "card", payment_status: "awaiting card" }); }
      else { setInvoiceId(r.invoiceId); toast.success(`${PAYMENT_LABELS[method]} invoice created and emailed, awaiting payment`); onDone({ payment_method: method, payment_status: `awaiting ${method}` }); }
      setEmailWarning(r.emailWarning||"");if (r.emailWarning) toast.warning(r.emailWarning);
      if (r.invoiceId) { setInvoiceId(r.invoiceId); try{const { supabase } = await import("@/integrations/supabase/client"); const {data:saved} = await supabase.from("invoices").select("*").eq("id",r.invoiceId).single(); if(saved) await prepareInvoicePdf(saved,company);}catch{toast.warning("Invoice saved. Retry PDF on the invoice page.");} }
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }
  async function markReceived() {
    const n = invoice ? Number(invoice.total) : Number(amount);
    if (!(n > 0)) return void toast.error("Enter the invoice amount.");
    setBusy(true);
    try { const r=await collect({data:{bookingId:booking.id,amount:n,method}}); onDone({payment_method:method,payment_status:"paid"}); toast.success(`${PAYMENT_LABELS[method]} received. Booking and invoice marked paid.`);setEmailWarning(r.emailWarning||""); if(r.emailWarning) toast.warning(r.emailWarning); }
    catch(e){toast.error((e as Error).message);} finally {setBusy(false);}
  }
  const hasInvoice = !!(invoice || invoiceId);
  return <section className="my-6 rounded-2xl border border-border p-5">
    <div className="mb-4 flex items-center justify-between gap-3"><h3 className="font-semibold">Payment</h3><span className={`rounded-full px-3 py-1 text-sm ${paid ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{paid ? <span className="inline-flex items-center gap-1"><CheckCircle2 className="size-4" />Paid{booking.payment_method ? ` by ${paymentMethodLabel(booking.payment_method)}` : ""}</span> : paymentStatusLabel(booking.payment_status)}</span></div>
    {!paid && <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Payment method">
        {PAYMENT_METHODS.map(({ value, label }) => { const I = METHOD_ICONS[value]; return <Button key={value} type="button" variant="outline" role="radio" aria-checked={method === value} onClick={() => setMethod(value)} className={`h-auto min-h-12 gap-2 py-2 text-sm ${method === value ? "border-primary bg-primary/10 text-primary" : "border-border"}`}><I className="size-4 shrink-0" />{label}</Button>; })}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{PAYMENT_METHODS.find(m => m.value === method)?.hint}</p>
      <label className="mt-4 block"><span className="admin-label">Amount (AUD)</span><input inputMode="decimal" readOnly={!!invoice} value={invoice ? String(invoice.total) : amount} onChange={e => setAmount(e.target.value.replace(/[^0-9.]/g, ""))} placeholder="0.00" className="admin-input" /></label>
      <Button className="mt-4 w-full" onClick={go} disabled={busy}>{busy ? "Working..." : method === "card" ? "Create & email card payment link" : `Create & email ${PAYMENT_LABELS[method]} invoice`}</Button>
      {method !== "card" && hasInvoice && <Button variant="outline" className="mt-3 w-full" disabled={busy} onClick={markReceived}><CheckCircle2 className="size-4" />{PAYMENT_LABELS[method]} received: mark as paid</Button>}
      {method === "card" && <p className="mt-2 text-xs text-muted-foreground">Opens a secure Stripe page. The booking is marked paid automatically once the customer pays.</p>}
      {method !== "card" && <p className="mt-2 text-xs text-muted-foreground">The invoice email and PDF carry the PayID and bank details saved under Online payments. Mark it paid only once the money has actually arrived.</p>}
    </>}
    {payid && <p className="mt-3 rounded-xl bg-primary/[0.06] p-3 text-sm">PayID payment: <strong>{payidStatusLabel(payid.status)}</strong>{payid.receipt_path ? ", receipt uploaded" : ", no receipt yet"}. <Link to="/admin/payid" className="font-medium text-primary underline">Review in PayID payments</Link></p>}
    {emailWarning&&<p role="status" className="mt-3 text-sm text-destructive">{emailWarning}</p>}
    {(invoice?.id || invoiceId) && <Button variant="ghost" asChild className="mt-3"><Link to="/admin/invoices/$id" params={{id:invoice?.id || invoiceId}}>Open invoice</Link></Button>}
    {url && <div className="mt-4 flex gap-2"><input readOnly value={url} className="admin-input" aria-label="Card payment link" /><Button variant="outline" aria-label="Copy link" onClick={() => { navigator.clipboard.writeText(url); toast.success("Link copied"); }}><Copy className="size-4" /></Button><Button variant="outline" asChild><a href={url} target="_blank" rel="noreferrer" aria-label="Open payment page"><ExternalLink className="size-4" /></a></Button></div>}
  </section>;
}
