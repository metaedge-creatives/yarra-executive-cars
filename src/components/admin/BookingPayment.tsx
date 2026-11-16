import { useEffect, useState } from "react";
import { estimateFare } from "@/lib/fare.functions";
import { Link } from "@tanstack/react-router";
import { useInvoices, useCompany } from "@/lib/admin-data";
import { prepareInvoicePdf } from "@/lib/pdf";
import { useServerFn } from "@tanstack/react-start";
import { Banknote, CreditCard, Copy, ExternalLink, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { bookingPayment, collectCash } from "@/lib/payments.functions";
import type { Booking } from "@/lib/admin-data";

export function BookingPayment({ booking, onDone }: { booking: Booking; onDone: (patch: Partial<Booking>) => void }) {
  const pay = useServerFn(bookingPayment);
  const collect = useServerFn(collectCash);
  const invoices = useInvoices().data ?? [];
  const company = useCompany().data;
  const invoice = invoices.find(i => i.booking_id === booking.id && i.kind === "invoice" && i.status !== "void");
  const [invoiceId, setInvoiceId] = useState("");
  const [emailWarning,setEmailWarning]=useState("");
  const [method, setMethod] = useState<"cash" | "card">(booking.payment_method === "card" ? "card" : "cash");
  const [amount, setAmount] = useState(booking.fare ? String(booking.fare) : (() => { const d = booking.details as { estimatedFare?: unknown } | null; return typeof d?.estimatedFare === "number" ? String(d.estimatedFare) : ""; })());
  const [url, setUrl] = useState(""); const [busy, setBusy] = useState(false);
  const paid = booking.payment_status === "paid";
  const estimate = useServerFn(estimateFare);
  useEffect(() => {
    if (amount || invoice || paid) return;
    const d = (booking.details ?? {}) as Record<string, unknown>;
    const pickup = String(d["pickup"] ?? booking.pickup ?? ""); const destination = String(d["destination"] ?? booking.dropoff ?? "");
    const vehicle = String(d["vehicle"] ?? booking.vehicle ?? ""); const journey = String(d["journey"] ?? booking.journey ?? "");
    if (pickup.length < 3 || !vehicle) return;
    let live = true;
    estimate({ data: { pickup, destination, vehicle, vehicleModel: d["vehicleModel"] ? String(d["vehicleModel"]) : undefined, isReturn: journey === "Return", stops: typeof d["stops"] === "string" ? d["stops"] : undefined, ...(journey === "Hourly" ? { hours: Number(d["hours"]) || 2 } : {}) } as never })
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
      else { setInvoiceId(r.invoiceId); toast.success("Cash invoice created, awaiting payment"); onDone({ payment_method: "cash", payment_status: "awaiting cash" }); }
      setEmailWarning(r.emailWarning||"");if (r.emailWarning) toast.warning(r.emailWarning);
      if (r.invoiceId) { setInvoiceId(r.invoiceId); try{const { supabase } = await import("@/integrations/supabase/client"); const {data:saved} = await supabase.from("invoices").select("*").eq("id",r.invoiceId).single(); if(saved) await prepareInvoicePdf(saved,company);}catch{toast.warning("Invoice saved. Retry PDF on the invoice page.");} }
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }
  async function cashCollected() {
    const n = invoice ? Number(invoice.total) : Number(amount);
    if (!(n > 0)) return void toast.error("Enter the invoice amount.");
    setBusy(true);
    try { const r=await collect({data:{bookingId:booking.id,amount:n}}); onDone({payment_method:"cash",payment_status:"paid"}); toast.success("Cash collected. Booking and invoice marked paid.");setEmailWarning(r.emailWarning||""); if(r.emailWarning) toast.warning(r.emailWarning); }
    catch(e){toast.error((e as Error).message);} finally {setBusy(false);}
  }
  return <section className="my-6 rounded-2xl border border-border p-5">
    <div className="mb-4 flex items-center justify-between"><h3 className="font-semibold">Payment</h3><span className={`rounded-full px-3 py-1 text-sm ${paid ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{paid ? <span className="inline-flex items-center gap-1"><CheckCircle2 className="size-4" />Paid{booking.payment_method ? ` by ${booking.payment_method}` : ""}</span> : booking.payment_status}</span></div>
    {!paid && <>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Payment method">
        {([["cash", "By cash", Banknote], ["card", "By card", CreditCard]] as const).map(([v, l, I]) => <Button key={v} type="button" variant="outline" role="radio" aria-checked={method === v} onClick={() => setMethod(v)} className={`h-12 gap-2 ${method === v ? "border-primary bg-primary/10 text-primary" : "border-border"}`}><I className="size-4" />{l}</Button>)}
      </div>
      <label className="mt-4 block"><span className="admin-label">Amount (AUD)</span><input inputMode="decimal" readOnly={!!invoice} value={invoice ? String(invoice.total) : amount} onChange={e => setAmount(e.target.value.replace(/[^0-9.]/g, ""))} placeholder="0.00" className="admin-input" /></label>
      <Button className="mt-4 w-full" onClick={go} disabled={busy}>{busy ? "Working..." : method === "cash" ? "Create & email cash invoice" : "Create & email card payment link"}</Button>
      {method === "cash" && (booking.payment_status === "awaiting cash" || invoiceId || invoice) && <Button variant="outline" className="mt-3 w-full" disabled={busy} onClick={cashCollected}><CheckCircle2 className="size-4" />Cash collected: mark as paid</Button>}
      {method === "card" && <p className="mt-2 text-xs text-muted-foreground">Opens a secure Stripe page. The booking is marked paid automatically once the customer pays.</p>}
    </>}
    {emailWarning&&<p role="status" className="mt-3 text-sm text-destructive">{emailWarning}</p>}
    {(invoice?.id || invoiceId) && <Button variant="ghost" asChild className="mt-3"><Link to="/admin/invoices/$id" params={{id:invoice?.id || invoiceId}}>Open invoice</Link></Button>}
    {url && <div className="mt-4 flex gap-2"><input readOnly value={url} className="admin-input" aria-label="Card payment link" /><Button variant="outline" aria-label="Copy link" onClick={() => { navigator.clipboard.writeText(url); toast.success("Link copied"); }}><Copy className="size-4" /></Button><Button variant="outline" asChild><a href={url} target="_blank" rel="noreferrer" aria-label="Open payment page"><ExternalLink className="size-4" /></a></Button></div>}
  </section>;
}
