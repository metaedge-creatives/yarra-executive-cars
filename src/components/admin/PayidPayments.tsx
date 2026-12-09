import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, ExternalLink, FileText, RotateCcw, Search, ShieldCheck, StickyNote, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { money, useInvoices } from "@/lib/admin-data";
import { payidAction, payidReceiptUrl } from "@/lib/payid.functions";
import { PAYID_STATUSES, PAYID_STATUS_LABELS, payidActionAllowed, payidStatusLabel, type PayidAction, type PayidStatus } from "@/lib/payid";
import { Empty, PageTitle, Panel } from "./ui";
import { TransferDetails } from "./Integrations";

const TONE: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  submitted: "bg-primary/15 text-primary",
  verifying: "bg-primary/15 text-primary",
  paid: "bg-primary text-primary-foreground",
  rejected: "bg-destructive/15 text-destructive",
  refunded: "bg-muted text-foreground",
};
const EVENT_LABELS: Record<string, string> = { created: "PayID chosen", receipt_uploaded: "Receipt uploaded", verification_started: "Verification started", approved: "Approved", rejected: "Rejected", refunded: "Refunded", note: "Note added" };
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("en-AU", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-");

function usePayidPayments() {
  return useQuery({
    queryKey: ["admin", "payid_payments"],
    queryFn: async () => {
      const { data, error } = await supabase.from("payid_payments").select("*, bookings(id,booking_number,name,email,phone,fare,pickup,dropoff,pickup_date,pickup_time)").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}
type Row = NonNullable<ReturnType<typeof usePayidPayments>["data"]>[number];

export function PayidPayments() {
  const { data: rows = [], isLoading, error } = usePayidPayments();
  const [filter, setFilter] = useState<PayidStatus | "all">("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const counts = useMemo(() => Object.fromEntries(PAYID_STATUSES.map((s) => [s, rows.filter((r) => r.status === s).length])) as Record<PayidStatus, number>, [rows]);
  const shown = rows.filter((r) => (filter === "all" || r.status === filter) && (!q.trim() || [r.bookings?.booking_number, r.bookings?.name, r.bookings?.email].some((v) => (v ?? "").toLowerCase().includes(q.trim().toLowerCase()))));
  const open = rows.find((r) => r.id === openId) ?? null;
  return <div>
    <PageTitle eyebrow="Finance" title="PayID payments" />
    <p className="-mt-4 mb-6 flex items-start gap-2 rounded-2xl bg-primary/[0.06] p-4 text-sm leading-relaxed text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" /><span>PayID does not tell the website when money arrives. Check your bank account first, then approve. A receipt uploaded by a customer never marks a booking paid by itself.</span></p>
    <Panel className="p-5 sm:p-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
        <button type="button" role="tab" aria-selected={filter === "all"} onClick={() => setFilter("all")} className={`admin-tab px-4 py-2 text-sm ${filter === "all" ? "admin-tab-on" : ""}`}>All ({rows.length})</button>
        {PAYID_STATUSES.map((s) => <button key={s} type="button" role="tab" aria-selected={filter === s} onClick={() => setFilter(s)} className={`admin-tab px-4 py-2 text-sm ${filter === s ? "admin-tab-on" : ""}`}>{PAYID_STATUS_LABELS[s]} ({counts[s]})</button>)}
      </div>
      <label className="admin-input-wrap mt-4 max-w-md"><Search className="size-4 shrink-0 text-muted-foreground" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search booking number, name or email" aria-label="Search PayID payments" className="admin-input-bare" /></label>
      {error ? <p role="alert" className="py-10 text-center text-destructive">PayID payments could not be loaded.</p> : isLoading ? <Empty text="Loading PayID payments..." /> : !shown.length ? <Empty text={rows.length ? "No PayID payments match this filter." : "No PayID payments yet. They appear here when a customer chooses PayID."} /> :
        <div className="mt-5"><table className="admin-stack w-full text-sm">
          <thead><tr className="border-b border-border text-left text-muted-foreground"><th className="py-3 pr-3 font-medium">Booking</th><th className="py-3 pr-3 font-medium">Customer</th><th className="py-3 pr-3 font-medium">Amount (AUD)</th><th className="py-3 pr-3 font-medium">Status</th><th className="py-3 pr-3 font-medium">Receipt</th><th className="py-3 pr-3 font-medium">Verified</th><th className="py-3 font-medium"><span className="sr-only">Open</span></th></tr></thead>
          <tbody>{shown.map((r) => <tr key={r.id} className="border-b border-border/60 align-top">
            <td className="whitespace-nowrap py-3 pr-3 font-medium text-primary">{r.bookings?.booking_number ?? "-"}</td>
            <td className="py-3 pr-3"><span className="block font-medium">{r.bookings?.name}</span><span className="block break-all text-muted-foreground">{r.bookings?.email}</span></td>
            <td className="py-3 pr-3">{r.amount ?? r.bookings?.fare ? money(r.amount ?? r.bookings?.fare) : "To be confirmed"}</td>
            <td className="py-3 pr-3"><span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${TONE[r.status] ?? TONE["pending"]}`}>{payidStatusLabel(r.status)}</span></td>
            <td className="py-3 pr-3">{r.receipt_path ? `Uploaded ${when(r.submitted_at)}` : "Not uploaded"}</td>
            <td className="py-3 pr-3">{r.verified_at ? <><span className="block">{when(r.verified_at)}</span><span className="block text-muted-foreground">{r.verified_by_name || "Team member"}</span></> : "-"}</td>
            <td className="py-3 text-right"><Button variant="outline" size="sm" onClick={() => setOpenId(r.id)}>Review</Button></td>
          </tr>)}</tbody>
        </table></div>}
    </Panel>
    <div className="mt-8"><TransferDetails /></div>
    <Dialog open={!!open} onOpenChange={(o) => { if (!o) setOpenId(null); }}>
      <DialogContent className="admin-portal max-h-[92vh] max-w-2xl overflow-y-auto">{open && <Review row={open} />}</DialogContent>
    </Dialog>
  </div>;
}

function Review({ row }: { row: Row }) {
  const qc = useQueryClient();
  const act = useServerFn(payidAction);
  const getUrl = useServerFn(payidReceiptUrl);
  const invoices = useInvoices().data ?? [];
  const invoice = invoices.find((i) => i.booking_id === row.booking_id && i.kind === "invoice" && i.status !== "void");
  const [note, setNote] = useState("");
  const [amount, setAmount] = useState(row.bookings?.fare ? String(row.bookings.fare) : "");
  const [busy, setBusy] = useState<PayidAction | null>(null);
  const [receipt, setReceipt] = useState<{ url: string; mime: string; name: string } | null>(null);
  const [receiptError, setReceiptError] = useState("");
  const events = useQuery({
    queryKey: ["admin", "payid_payment_events", row.id],
    queryFn: async () => { const { data, error } = await supabase.from("payid_payment_events").select("*").eq("payid_payment_id", row.id).order("created_at", { ascending: false }); if (error) throw error; return data; },
  });
  useEffect(() => {
    let live = true; setReceipt(null); setReceiptError("");
    if (!row.receipt_path) return;
    getUrl({ data: { id: row.id } }).then((r) => { if (live) setReceipt(r); }).catch((e) => { if (live) setReceiptError((e as Error).message); });
    return () => { live = false; };
  }, [row.id, row.receipt_path]); // eslint-disable-line react-hooks/exhaustive-deps

  async function run(action: PayidAction) {
    const n = note.trim();
    if ((action === "reject" || action === "refund" || action === "note") && !n) return void toast.error(action === "note" ? "Write a note first." : "Write the reason in the note box first.");
    const charge = invoice ? Number(invoice.total) : Number(amount);
    if (action === "approve" && !(charge > 0)) return void toast.error("Enter the amount received in AUD.");
    setBusy(action);
    try {
      const r = await act({ data: { id: row.id, action, note: n, ...(action === "approve" && !invoice ? { amount: charge } : {}) } });
      toast.success({ verify: "Marked as under verification", approve: "Payment approved. Booking and invoice marked paid.", reject: "Payment rejected and the customer was asked to upload again", refund: "Marked as refunded", note: "Note saved" }[action]);
      if (r.emailWarning) toast.warning(`Email not sent: ${r.emailWarning}`);
      setNote("");
      await qc.invalidateQueries({ queryKey: ["admin"] });
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(null); }
  }
  const can = (a: PayidAction) => payidActionAllowed(row.status, a);
  const b = row.bookings;
  return <>
    <DialogHeader><DialogTitle className="text-2xl">PayID payment {b?.booking_number}</DialogTitle><DialogDescription>Reference the customer was asked to use: {b?.booking_number}. Check your bank account before approving.</DialogDescription></DialogHeader>
    <div className="flex flex-wrap items-center gap-3"><span className={`rounded-full px-3 py-1 text-sm font-medium ${TONE[row.status] ?? TONE["pending"]}`}>{payidStatusLabel(row.status)}</span>{b && <Button variant="ghost" size="sm" asChild><Link to="/admin/bookings/$id" params={{ id: b.id }}>Open booking<ExternalLink className="size-4" /></Link></Button>}{row.invoice_id && <Button variant="ghost" size="sm" asChild><Link to="/admin/invoices/$id" params={{ id: row.invoice_id }}>Open invoice</Link></Button>}</div>
    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
      <div><dt className="text-muted-foreground">Customer</dt><dd className="font-medium">{b?.name}</dd><dd className="break-all text-muted-foreground">{b?.email}{b?.phone ? `, ${b.phone}` : ""}</dd></div>
      <div><dt className="text-muted-foreground">Journey</dt><dd className="font-medium">{[b?.pickup, b?.dropoff].filter(Boolean).join(" to ") || "-"}</dd><dd className="text-muted-foreground">{[b?.pickup_date, b?.pickup_time].filter(Boolean).join(" ")}</dd></div>
      <div><dt className="text-muted-foreground">Amount (AUD)</dt><dd className="font-medium">{row.amount ? money(row.amount) : invoice ? `${money(invoice.total)} (invoice ${invoice.number})` : b?.fare ? `${money(b.fare)} (booking fare)` : "Not set yet"}</dd></div>
      <div><dt className="text-muted-foreground">Verified</dt><dd className="font-medium">{row.verified_at ? `${when(row.verified_at)} by ${row.verified_by_name || "team member"}` : "Not yet"}</dd></div>
      {row.customer_note && <div className="sm:col-span-2"><dt className="text-muted-foreground">Customer note</dt><dd className="font-medium">{row.customer_note}</dd></div>}
      {row.admin_note && <div className="sm:col-span-2"><dt className="text-muted-foreground">Latest internal note</dt><dd className="font-medium">{row.admin_note}</dd></div>}
    </dl>
    <section className="rounded-2xl border border-border p-4">
      <h3 className="mb-3 font-semibold">Receipt</h3>
      {!row.receipt_path ? <p className="text-sm text-muted-foreground">The customer has not uploaded a receipt.</p> : receiptError ? <p role="alert" className="text-sm text-destructive">{receiptError}</p> : !receipt ? <p className="text-sm text-muted-foreground">Loading receipt...</p> : <>
        {receipt.mime.startsWith("image/") ? <a href={receipt.url} target="_blank" rel="noreferrer"><img src={receipt.url} alt={`Receipt uploaded for ${b?.booking_number ?? "booking"}`} className="max-h-96 w-full rounded-xl border border-border bg-muted object-contain" /></a> : <p className="flex items-center gap-2 text-sm"><FileText className="size-4 text-primary" /><span className="min-w-0 break-all">{receipt.name}</span></p>}
        <Button variant="outline" size="sm" asChild className="mt-3"><a href={receipt.url} target="_blank" rel="noreferrer">Open receipt<ExternalLink className="size-4" /></a></Button>
        <p className="mt-2 text-xs text-muted-foreground">Uploaded {when(row.submitted_at)}. A receipt can be edited, so always confirm the money in your bank account.</p>
      </>}
    </section>
    {can("approve") && !invoice && <label className="block"><span className="admin-label">Amount received (AUD)</span><input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))} placeholder="0.00" className="admin-input" /></label>}
    <label className="block"><span className="admin-label">Internal note (not shown to the customer)</span><textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} rows={3} placeholder="Required when rejecting or refunding" className="admin-input" /></label>
    <div className="grid gap-2 sm:grid-cols-2">
      {can("approve") && <Button disabled={!!busy} onClick={() => run("approve")}><CheckCircle2 className="size-4" />{busy === "approve" ? "Approving..." : "Approve: money received"}</Button>}
      {can("verify") && <Button variant="outline" disabled={!!busy} onClick={() => run("verify")}><ShieldCheck className="size-4" />Mark under verification</Button>}
      {can("reject") && <Button variant="destructive" disabled={!!busy} onClick={() => run("reject")}><XCircle className="size-4" />Reject</Button>}
      {can("refund") && <Button variant="outline" disabled={!!busy} onClick={() => run("refund")}><RotateCcw className="size-4" />Mark as refunded</Button>}
      <Button variant="outline" disabled={!!busy} onClick={() => run("note")}><StickyNote className="size-4" />Save note</Button>
    </div>
    {can("refund") && <p className="text-xs text-muted-foreground">Marking as refunded only updates your records. Send the money back from your bank first.</p>}
    <section>
      <h3 className="mb-3 font-semibold">Activity log</h3>
      {events.isLoading ? <p className="text-sm text-muted-foreground">Loading...</p> : <ol className="space-y-3">{(events.data ?? []).map((e) => <li key={e.id} className="rounded-xl border border-border/70 p-3 text-sm"><p className="flex flex-wrap justify-between gap-2"><span className="font-medium">{EVENT_LABELS[e.action] ?? e.action}</span><span className="text-muted-foreground">{when(e.created_at)}</span></p><p className="text-muted-foreground">{e.actor_name || "System"}{e.to_status && e.from_status !== e.to_status ? `, status: ${payidStatusLabel(e.to_status)}` : ""}</p>{e.note && <p className="mt-1 break-words">{e.note}</p>}</li>)}</ol>}
    </section>
  </>;
}
