import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Clock3, FileUp, ShieldCheck, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { finishPayidReceipt, getPayidPayment, startPayidReceipt } from "@/lib/payid.functions";
import { RECEIPT_ACCEPT, RECEIPT_BUCKET, payidStatusLabel, receiptProblem } from "@/lib/payid";
import { CopyValue } from "./CopyValue";

type Payment = NonNullable<Awaited<ReturnType<typeof getPayidPayment>>>;
const aud = (n: number) => "$" + n.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const STATUS_TEXT: Record<string, string> = {
  pending: "Pay with the details below, then upload your receipt or a screenshot of the transfer.",
  submitted: "We have your receipt. Our team will check it against our bank account. Your booking is marked paid only after that check.",
  verifying: "Our team is checking your payment against our bank account.",
  paid: "Your payment has been verified. Thank you.",
  rejected: "We could not match your receipt to a payment. Please check the details and upload it again, or contact us.",
  refunded: "This payment has been refunded.",
};

/** PayID instructions and receipt upload for one booking, opened with its private payment link. */
export function PayidPayment({ token, className = "" }: { token: string; className?: string }) {
  const [payment, setPayment] = useState<Payment | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let live = true; setState("loading");
    getPayidPayment({ data: { token } }).then((p) => { if (!live) return; setPayment(p); setState(p ? "ready" : "missing"); }).catch(() => { if (live) setState("error"); });
    return () => { live = false; };
  }, [token]);

  function choose(f: File | null) {
    setError(""); setSent(false);
    if (!f) return void setFile(null);
    const problem = receiptProblem(f.type, f.size);
    if (problem) { setFile(null); if (input.current) input.current.value = ""; return void setError(problem); }
    setFile(f);
  }

  async function upload() {
    if (!file || busy) return;
    setBusy(true); setError("");
    try {
      const start = await startPayidReceipt({ data: { token, mime: file.type, size: file.size } });
      const up = await supabase.storage.from(RECEIPT_BUCKET).uploadToSignedUrl(start.path, start.uploadToken, file, { contentType: file.type });
      if (up.error) throw new Error("The receipt did not upload. Please check your connection and try again.");
      const saved = await finishPayidReceipt({ data: { token, path: start.path, fileName: file.name, note } });
      if (saved) setPayment(saved);
      setSent(true); setFile(null); setNote(""); if (input.current) input.current.value = "";
    } catch (e) { setError(e instanceof Error ? e.message : "The receipt could not be sent. Please try again."); }
    finally { setBusy(false); }
  }

  const box = `rounded-2xl border border-border bg-primary/[0.05] p-5 text-left ${className}`;
  if (state === "loading") return <div className={box} role="status">Loading payment details...</div>;
  if (state === "error") return <div className={box} role="alert">Payment details could not be loaded. Please refresh the page.</div>;
  if (state === "missing" || !payment) return <div className={box} role="alert">This payment link is not valid. Please use the link from your booking email or contact us.</div>;

  const rows: [string, string, boolean][] = [
    ...(payment.payid ? [["PayID", payment.payid, true] as [string, string, boolean]] : []),
    ...(payment.payidName ? [["Account name", payment.payidName, false] as [string, string, boolean]] : []),
    ["Amount (AUD)", payment.amount ? aud(payment.amount) : "Confirmed by our team with your fare", false],
    ["Reference", payment.reference, true],
  ];
  const Icon = payment.status === "paid" ? CheckCircle2 : payment.status === "rejected" ? XCircle : payment.status === "pending" ? ShieldCheck : Clock3;
  return <div className={box}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-lg font-medium text-primary">Pay by PayID</p>
      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${payment.status === "rejected" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}><Icon className="size-4" />{payidStatusLabel(payment.status)}</span>
    </div>
    {!payment.payid && <p className="mt-3 text-base text-muted-foreground">Our team will send you the PayID details with your confirmation.</p>}
    <dl className="mt-4 space-y-2 text-base">{rows.map(([label, value, copy]) => <div key={label} className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)_auto] items-center gap-3"><dt className="text-muted-foreground">{label}</dt><dd className="min-w-0 break-words font-medium">{value}</dd>{copy ? <CopyValue value={value} label={label} /> : <span />}</div>)}</dl>
    <p className="mt-4 text-sm leading-relaxed text-muted-foreground" aria-live="polite">{STATUS_TEXT[payment.status] ?? STATUS_TEXT["pending"]}</p>
    {payment.receiptName && <p className="mt-2 text-sm text-muted-foreground">Receipt on file: <span className="break-all font-medium text-foreground">{payment.receiptName}</span></p>}
    {payment.canUpload && <div className="mt-5 border-t border-border pt-5">
      <label className="block text-base font-medium" htmlFor={`receipt-${token}`}>{payment.receiptName ? "Replace your receipt" : "Upload your payment receipt"}</label>
      <p className="mt-1 text-sm text-muted-foreground">JPG, PNG, WebP or PDF, up to 5 MB.</p>
      <input ref={input} id={`receipt-${token}`} type="file" accept={RECEIPT_ACCEPT} onChange={(e) => choose(e.target.files?.[0] ?? null)} className="mt-3 block w-full min-w-0 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-foreground" />
      <label className="mt-4 block text-sm text-muted-foreground" htmlFor={`receipt-note-${token}`}>Note for our team (optional)</label>
      <input id={`receipt-note-${token}`} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="e.g. paid from a business account" className="mt-1 block h-11 w-full min-w-0 rounded-xl border border-border bg-background px-3 text-base" />
      <Button type="button" className="mt-4 w-full sm:w-auto" disabled={!file || busy} onClick={upload}><FileUp />{busy ? "Sending receipt..." : "Send receipt"}</Button>
    </div>}
    {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    {sent && <p role="status" className="mt-3 flex items-start gap-2 text-sm font-medium text-primary"><CheckCircle2 className="mt-0.5 size-4 shrink-0" />Receipt sent. We will email you once the payment is verified.</p>}
  </div>;
}
