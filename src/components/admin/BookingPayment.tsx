import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Banknote, CreditCard, Copy, ExternalLink, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { bookingPayment } from "@/lib/payments.functions";
import type { Booking } from "@/lib/admin-data";

export function BookingPayment({ booking, onDone }: { booking: Booking; onDone: (patch: Partial<Booking>) => void }) {
  const pay = useServerFn(bookingPayment);
  const [method, setMethod] = useState<"cash" | "card">((booking.payment_method as "cash" | "card") || "cash");
  const [amount, setAmount] = useState(booking.fare ? String(booking.fare) : "");
  const [url, setUrl] = useState(""); const [busy, setBusy] = useState(false);
  const paid = booking.payment_status === "paid";
  async function go() {
    const n = Number(amount);
    if (!(n > 0)) { toast.error("Enter the amount to charge."); return; }
    setBusy(true);
    try {
      const r = await pay({ data: { bookingId: booking.id, method, amount: n, origin: window.location.origin } });
      if (!r.ok) { toast.error(r.error); return; }
      if (r.url) { setUrl(r.url); toast.success("Card payment page ready"); onDone({ payment_method: "card", payment_status: "awaiting card" }); }
      else { toast.success("Cash payment recorded"); onDone({ payment_method: "cash", payment_status: "paid" }); }
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }
  return <section className="my-6 rounded-2xl border border-border p-5">
    <div className="mb-4 flex items-center justify-between"><h3 className="font-semibold">Payment</h3><span className={`rounded-full px-3 py-1 text-sm ${paid ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{paid ? <span className="inline-flex items-center gap-1"><CheckCircle2 className="size-4" />Paid{booking.payment_method ? ` by ${booking.payment_method}` : ""}</span> : booking.payment_status}</span></div>
    {!paid && <>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Payment method">
        {([["cash", "By cash", Banknote], ["card", "By card", CreditCard]] as const).map(([v, l, I]) => <button key={v} type="button" role="radio" aria-checked={method === v} onClick={() => setMethod(v)} className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${method === v ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/40"}`}><I className="size-4" />{l}</button>)}
      </div>
      <label className="mt-4 block"><span className="admin-label">Amount (AUD)</span><input inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value.replace(/[^0-9.]/g, ""))} placeholder="0.00" className="admin-input" /></label>
      <Button className="mt-4 w-full" onClick={go} disabled={busy}>{busy ? "Working..." : method === "cash" ? "Record cash payment" : "Create card payment link"}</Button>
      {method === "card" && <p className="mt-2 text-xs text-muted-foreground">Opens a secure Stripe page. The booking is marked paid automatically once the customer pays.</p>}
    </>}
    {url && <div className="mt-4 flex gap-2"><input readOnly value={url} className="admin-input" aria-label="Card payment link" /><Button variant="outline" aria-label="Copy link" onClick={() => { navigator.clipboard.writeText(url); toast.success("Link copied"); }}><Copy className="size-4" /></Button><Button variant="outline" asChild><a href={url} target="_blank" rel="noreferrer" aria-label="Open payment page"><ExternalLink className="size-4" /></a></Button></div>}
  </section>;
}
