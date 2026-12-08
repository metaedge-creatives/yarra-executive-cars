import { payeeDetailsText } from "@/lib/payment-instructions";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowLeft, Repeat, Download, Send, CheckCircle2, Pencil, Trash2, Ban, Wallet, X, Printer } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Empty, Panel } from "@/components/admin/ui";
import { DocEditor } from "@/components/admin/DocEditor";
import { InvoicePdfButton } from "@/components/admin/InvoicePdfButton";
import { prepareInvoicePdf } from "@/lib/pdf";
import { useCompany, usePayments, useInvoices, money, cap, type Invoice } from "@/lib/admin-data";
import { displayStatus, downloadInvoice, emailInvoice, markPaid, nextNumber, recordPayment, type Item } from "@/lib/invoice-actions";
import { paymentMethodLabel } from "@/lib/payment-methods";
import { sendDocumentEmail } from "@/lib/finance.functions";
import { STATUS_STYLE } from "./admin.invoices.index";
const wingIcon = "/favicon.svg";
import { appAlert, appConfirm, appPrompt } from "@/components/ui/app-dialog";

export const Route = createFileRoute("/_authenticated/admin/invoices/$id")({ head: () => ({ meta: [{ title: "Invoices Detail | Yarra Admin" },{ name: "description", content: "Private Yarra Executive Cars invoices detail management." },{ property: "og:title", content: "Invoices Detail | Yarra Admin" },{ property: "og:description", content: "Private Yarra Executive Cars invoices detail management." },{ property: "og:type", content: "website" },{ name: "twitter:card", content: "summary" },{ name: "robots", content: "noindex, nofollow" }] }),
  
  component: InvoiceView,
});

function InvoiceView() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const send = useServerFn(sendDocumentEmail);
  const companyQuery = useCompany();
  const company = companyQuery.data;
  const all = useInvoices().data ?? [];
  const paymentsQuery = usePayments();
  const allPayments = paymentsQuery.data ?? [];
  const payments = allPayments.filter((p) => p.invoice_id === id);
  const { data: inv, isLoading } = useQuery({ queryKey: ["admin", "invoice", id], queryFn: async () => (await supabase.from("invoices").select("*").eq("id", id).maybeSingle()).data as Invoice | null });
  const [editing, setEditing] = useState(false);
  const [emailing, setEmailing] = useState(false);
  const [paying, setPaying] = useState(false);
  if (isLoading) return <Empty text="Loading…" />;
  if (!inv) return <Empty text="Document not found." />;
  const items = (inv.items as Item[]) ?? [];
  const paid = payments.reduce((s, p) => s + Number(p.amount), 0);
  const balance = Math.max(0, Number(inv.total) - paid);
  const st = displayStatus(inv);
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });

  async function toInvoice() {
    if (!inv) return;
    try {
      const { data, error } = await supabase.from("invoices").insert({ kind: "invoice", number: nextNumber(company?.invoice_prefix || "YEC-", all), booking_id: inv.booking_id, customer_name: inv.customer_name, customer_email: inv.customer_email, items: inv.items, gst_percent: inv.gst_percent, admin_fee_percent: inv.admin_fee_percent, discount: inv.discount, subtotal: inv.subtotal, total: inv.total, due_at: new Date(Date.now() + (company?.default_due_days ?? 7) * 864e5).toISOString().slice(0, 10), notes: inv.notes, status: "draft" }).select("*").single();
      if (error) throw error;
      if (!data) throw new Error("Invoice was not created.");
      const accepted = await supabase.from("invoices").update({ status: "accepted" }).eq("id", inv.id);
      if (accepted.error) toast.warning("Invoice created, but quote status could not be updated.");
      try { await prepareInvoicePdf(data, company); } catch { toast.warning("Invoice saved. Retry PDF on its page."); }
      refresh(); toast.success("Invoice created from quote");
      navigate({ to: "/admin/invoices/$id", params: { id: data.id } });
    } catch (error) { toast.error(error instanceof Error ? error.message : "Invoice could not be created."); }
  }
  async function del() {
    if (!inv || !(await appConfirm(`Delete ${inv.number}?`))) return;
    await supabase.from("payments").delete().eq("invoice_id", inv.id);
    await supabase.from("invoices").delete().eq("id", inv.id);
    refresh(); navigate({ to: "/admin/invoices" });
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-2 print:hidden">
        <Link to="/admin/invoices" className="mr-auto inline-flex items-center gap-2 text-sm text-muted-foreground/60 hover:text-primary"><ArrowLeft className="size-4" /> All documents</Link>
        <span className={`rounded-full border px-3 py-1 text-[0.65rem] uppercase tracking-widest ${STATUS_STYLE[st] ?? ""}`}>{st}</span>
        <Button variant="ghost" onClick={() => setEditing(true)} className="btn-outline-light"><Pencil className="size-4" /> Edit</Button>
        <Button variant="ghost" onClick={() => setEmailing(true)} className="btn-outline-light"><Send className="size-4" /> Email</Button>
        <InvoicePdfButton invoice={inv} company={company} paid={paid} disabled={companyQuery.isPending || companyQuery.isError || paymentsQuery.isPending || paymentsQuery.isError} />
        <Button variant="ghost" onClick={() => window.print()} className="btn-outline-light"><Printer className="size-4" /></Button>
        {inv.kind === "quote" && <Button variant="ghost" onClick={toInvoice} className="btn-gold"><Repeat className="size-4" /> Convert to invoice</Button>}
        {inv.kind === "invoice" && inv.status !== "paid" && inv.status !== "void" && <>
          <Button variant="ghost" onClick={() => setPaying(true)} className="btn-outline-light"><Wallet className="size-4" /> Record payment</Button>
          <Button variant="ghost" onClick={() => setPaying(true)} className="btn-gold"><CheckCircle2 className="size-4" /> Mark as paid</Button>
        </>}
        {inv.status !== "void" && <Button variant="ghost" title="Void" onClick={async () => { if ((await appConfirm("Void this document?"))) { await supabase.from("invoices").update({ status: "void" }).eq("id", inv.id); refresh(); } }} className="btn-outline-light"><Ban className="size-4" /></Button>}
        <Button variant="ghost" title="Delete" onClick={del} className="btn-outline-light !text-destructive"><Trash2 className="size-4" /></Button>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
        <div id="print-doc" className="relative w-full min-w-0 max-w-3xl overflow-hidden rounded-lg border border-primary/20 bg-card p-5 text-foreground shadow-lg sm:p-10 print:border-0 print:shadow-none">
          {inv.status === "paid" && <span className="absolute left-[-44px] top-6 -rotate-45 bg-success px-14 py-1 text-xs font-bold tracking-widest text-primary-foreground">PAID</span>}
          <div className="flex items-start justify-between gap-6 border-b border-border/30 pb-6">
            <div className="flex items-center gap-3"><img src={wingIcon} alt="" className="h-12 w-auto" /><div><p className="font-display text-xl font-semibold tracking-[0.14em] text-foreground">YARRA</p><p className="text-[0.6rem] uppercase tracking-[0.22em] text-foreground">Executive Cars</p></div></div>
            <div className="text-right text-xs leading-relaxed text-foreground"><p className="font-semibold text-foreground">{company?.company_name}</p>{company?.abn && <p>ABN {company.abn}</p>}<p>{company?.address}</p><p>{company?.phone}</p><p>{company?.email}</p></div>
          </div>
          <div className="mt-6 flex flex-col justify-between gap-6 sm:flex-row">
            <div><p className="text-[0.6rem] uppercase tracking-[0.2em] text-foreground">{inv.kind === "quote" ? "Prepared for" : "Billed to"}</p><p className="mt-1 font-semibold">{inv.customer_name}</p><p className="text-sm text-foreground">{inv.customer_email}</p></div>
            <div className="text-left sm:text-right"><p className="font-display text-3xl uppercase text-primary">{inv.kind === "quote" ? "Quote" : "Tax invoice"}</p><p className="text-sm">{inv.number}</p><p className="text-xs text-foreground">Issued {inv.issued_at}{inv.due_at && ` · ${inv.kind === "quote" ? "Valid until" : "Due"} ${inv.due_at}`}</p></div>
          </div>
          <div className="mt-8 overflow-x-auto"><table className="w-full min-w-[460px] text-sm">
            <thead><tr className="border-b border-border/30 text-left text-[0.62rem] uppercase tracking-[0.18em] text-foreground"><th className="py-2">Description</th><th className="py-2 text-right">Qty</th><th className="py-2 text-right">Price</th><th className="py-2 text-right">Amount</th></tr></thead>
            <tbody>{items.map((it, i) => <tr key={i} className="border-b border-border"><td className="py-3 pr-4">{it.description}</td><td className="py-3 text-right">{it.qty}</td><td className="py-3 text-right">{money(it.price)}</td><td className="py-3 text-right">{money(it.qty * it.price)}</td></tr>)}</tbody>
          </table></div>
          <div className="ml-auto mt-6 w-64 space-y-1 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{money(Number(inv.subtotal) + Number(inv.discount ?? 0))}</span></div>
            {Number(inv.discount) > 0 && <div className="flex justify-between"><span>Discount</span><span>−{money(inv.discount)}</span></div>}
            <div className="flex justify-between"><span>GST ({Number(inv.gst_percent)}%)</span><span>{money(Number(inv.subtotal) * Number(inv.gst_percent) / 100)}</span></div>
            {Number((inv as { admin_fee_percent?: number }).admin_fee_percent ?? 0) > 0 && <div className="flex justify-between"><span>Admin fee ({Number((inv as { admin_fee_percent?: number }).admin_fee_percent ?? 0)}%)</span><span>{money(Number(inv.subtotal) * Number((inv as { admin_fee_percent?: number }).admin_fee_percent ?? 0) / 100)}</span></div>}
            <div className="flex justify-between border-t border-border/40 pt-2 text-lg font-semibold"><span>Total AUD</span><span className="text-foreground">{money(inv.total)}</span></div>
            {inv.kind === "invoice" && paid > 0 && <><div className="flex justify-between text-foreground"><span>Paid</span><span>−{money(paid)}</span></div><div className="flex justify-between font-semibold"><span>Balance due</span><span>{money(balance)}</span></div></>}
          </div>
          {inv.notes && <p className="mt-8 whitespace-pre-wrap text-sm text-foreground">{inv.notes}</p>}
          {inv.kind === "invoice" && company?.payment_terms && <p className="mt-4 text-sm text-foreground">{company.payment_terms}</p>}
          {inv.kind === "invoice" && payeeDetailsText(company) && <p className="mt-2 whitespace-pre-wrap text-sm text-foreground"><b>How to pay</b>{"\n"}{payeeDetailsText(company)}</p>}
          <p className="mt-10 border-t border-border pt-4 text-center text-xs text-foreground">{company?.invoice_footer}</p>
        </div>
        <div className="space-y-4 print:hidden">
          <Panel className="p-5">
            <p className="admin-label">Summary</p>
            <dl className="mt-3 space-y-2 text-sm">
              {[["Total", money(inv.total)], ["Paid", money(paid)], ["Balance", money(inv.kind === "invoice" ? balance : 0)], ["Last emailed", inv.sent_at ? new Date(inv.sent_at).toLocaleString("en-AU") : "Never"], ["Paid on", inv.paid_at ?? ","]].map(([k, v]) => <div key={k} className="flex justify-between"><dt className="text-muted-foreground/55">{k}</dt><dd className="text-foreground">{v}</dd></div>)}
            </dl>
          </Panel>
          {inv.kind === "invoice" && <Panel className="p-5">
            <p className="admin-label">Payments</p>
            {payments.length === 0 ? <p className="mt-3 text-sm text-muted-foreground/50">No payments yet.</p> : <ul className="mt-3 space-y-2 text-sm">{payments.map((p) => <li key={p.id} className="flex justify-between"><span className="text-muted-foreground/70">{p.paid_at} · {cap(p.method)}</span><span className="text-primary">{money(p.amount)}</span></li>)}</ul>}
            <Link to="/admin/receipts" className="mt-3 inline-block text-xs text-primary hover:text-primary">View receipts →</Link>
          </Panel>}
        </div>
      </div>
      {editing && <DocEditor kind={inv.kind as "invoice" | "quote"} existing={inv} onClose={() => { setEditing(false); refresh(); }} />}
      {emailing && <EmailDialog inv={inv} onClose={() => setEmailing(false)} onSend={async (to, message) => { const r = await emailInvoice(send, inv, company, paid, { to, message }); if (r.ok) { toast.success(`Sent to ${to}`); refresh(); setEmailing(false); } else toast.error(r.error); }} />}
      {paying && <PayDialog balance={balance} onClose={() => setPaying(false)} onSave={async (amount, method, reference, date) => { try { await recordPayment({ invoice: inv, amount, method, reference, date, payments: allPayments }); toast.success("Payment recorded"); refresh(); setPaying(false); } catch (e) { toast.error((e as Error).message); } }} />}
    </div>
  );
}

function EmailDialog({ inv, onClose, onSend }: { inv: Invoice; onClose: () => void; onSend: (to: string, message: string) => Promise<void> }) {
  const [to, setTo] = useState(inv.customer_email ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={async (e) => { e.preventDefault(); setBusy(true); await onSend(to.trim(), message.trim()); setBusy(false); }} className="admin-glass w-full max-w-md space-y-4 rounded-lg p-8">
        <div className="flex items-center justify-between"><h2 className="font-display text-2xl text-foreground">Email {inv.number}</h2><Button variant="ghost" type="button" onClick={onClose}><X className="size-5 text-muted-foreground/60" /></Button></div>
        <label className="block"><span className="admin-label">To</span><input type="email" required value={to} onChange={(e) => setTo(e.target.value)} className="admin-input" /></label>
        <label className="block"><span className="admin-label">Message (optional)</span><textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Leave empty to use the standard message" className="admin-input" /></label>
        <p className="text-xs text-muted-foreground/50">The PDF is attached automatically. Sending uses the Resend details in Email center → Email settings.</p>
        <Button variant="ghost" disabled={busy} className="btn-gold w-full justify-center"><Send className="size-4" /> {busy ? "Sending…" : "Send"}</Button>
      </form>
    </div>
  );
}

export function PayDialog({ balance, onClose, onSave }: { balance: number; onClose: () => void; onSave: (amount: number, method: string, reference: string, date: string) => Promise<void> }) {
  const [amount, setAmount] = useState(balance.toFixed(2));
  const [method, setMethod] = useState("payid");
  const [reference, setReference] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={async (e) => { e.preventDefault(); const a = Number(amount); if (a > 0) await onSave(a, method, reference, date); }} className="admin-glass w-full max-w-md space-y-4 rounded-lg p-8">
        <div className="flex items-center justify-between"><h2 className="font-display text-2xl text-foreground">Record payment</h2><Button variant="ghost" type="button" onClick={onClose}><X className="size-5 text-muted-foreground/60" /></Button></div>
        <p className="text-sm text-muted-foreground/60">Balance due: {money(balance)}. Partial payments are allowed.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="admin-label">Amount</span><input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="admin-input" /></label>
          <label className="block"><span className="admin-label">Date</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="admin-input" /></label>
        </div>
        <label className="block"><span className="admin-label">Method</span><select value={method} onChange={(e) => setMethod(e.target.value)} className="admin-input">{["card", "cash", "payid", "eft", "cabcharge", "bank transfer", "online"].map((m) => <option key={m} value={m}>{paymentMethodLabel(m)}</option>)}</select></label>
        <label className="block"><span className="admin-label">Reference</span><input value={reference} onChange={(e) => setReference(e.target.value)} className="admin-input" /></label>
        <Button variant="ghost" className="btn-gold w-full justify-center">Save payment</Button>
      </form>
    </div>
  );
}
