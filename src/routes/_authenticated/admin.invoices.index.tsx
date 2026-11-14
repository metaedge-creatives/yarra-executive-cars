import { Button } from "@/components/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { Plus, FileText, Trash2, FileCheck2, Clock3, BadgeDollarSign, CheckCircle2, Search, Send, Download, X, Copy } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle, Panel, Empty } from "@/components/admin/ui";
import { DocEditor } from "@/components/admin/DocEditor";
import { useInvoices, usePayments, useCompany, money, cap, type Invoice } from "@/lib/admin-data";
import { displayStatus, paidFor, downloadInvoice, emailInvoice, markPaid, nextNumber } from "@/lib/invoice-actions";
import { sendDocumentEmail } from "@/lib/finance.functions";
import { appAlert, appConfirm, appPrompt } from "@/components/ui/app-dialog";

export const Route = createFileRoute("/_authenticated/admin/invoices/")({ head: () => ({ meta: [{ title: "Invoices | Yarra Admin" },{ name: "description", content: "Private Yarra Executive Cars invoices management." },{ property: "og:title", content: "Invoices | Yarra Admin" },{ property: "og:description", content: "Private Yarra Executive Cars invoices management." },{ property: "og:type", content: "website" },{ name: "twitter:card", content: "summary" },{ name: "robots", content: "noindex, nofollow" }] }),
  
  component: Invoices,
});

const TABS = ["all", "quote", "invoice", "draft", "sent", "paid", "overdue", "void"] as const;
export const STATUS_STYLE: Record<string, string> = {
  draft: "border-border/30 text-muted-foreground/70", sent: "border-primary/40 text-primary", paid: "border-success/40 text-success",
  overdue: "border-destructive/40 text-destructive", void: "border-border/20 text-muted-foreground/40 line-through", accepted: "border-success/40 text-success", declined: "border-destructive/40 text-destructive",
};

function Invoices() {
  const qc = useQueryClient();
  const send = useServerFn(sendDocumentEmail);
  const { data = [], isLoading } = useInvoices();
  const payments = usePayments().data ?? [];
  const company = useCompany().data;
  const [tab, setTab] = useState<(typeof TABS)[number]>("all");
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState("newest");
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [creating, setCreating] = useState<"invoice" | "quote" | null>(null);
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => {
    let r = data.filter((i) => {
      const st = displayStatus(i);
      if (tab === "quote" || tab === "invoice") { if (i.kind !== tab) return false; }
      else if (tab !== "all" && st !== tab) return false;
      if (from && i.issued_at < from) return false;
      if (to && i.issued_at > to) return false;
      const s = q.trim().toLowerCase();
      return !s || [i.number, i.customer_name, i.customer_email].some((v) => (v ?? "").toLowerCase().includes(s));
    });
    r = [...r].sort((a, b) => sort === "oldest" ? a.issued_at.localeCompare(b.issued_at) : sort === "amount" ? Number(b.total) - Number(a.total) : sort === "due" ? (a.due_at ?? "9").localeCompare(b.due_at ?? "9") : b.created_at.localeCompare(a.created_at));
    return r;
  }, [data, tab, q, from, to, sort]);

  const inv = data.filter((i) => i.kind === "invoice" && i.status !== "void");
  const sum = (arr: Invoice[]) => arr.reduce((s, i) => s + Number(i.total), 0);
  const outstanding = inv.filter((i) => ["sent", "overdue"].includes(displayStatus(i))).reduce((s, i) => s + Number(i.total) - paidFor(i.id, payments), 0);
  const overdue = inv.filter((i) => displayStatus(i) === "overdue").reduce((s, i) => s + Number(i.total) - paidFor(i.id, payments), 0);
  const count = (t: string) => t === "all" ? data.length : t === "quote" || t === "invoice" ? data.filter((i) => i.kind === t).length : data.filter((i) => displayStatus(i) === t).length;
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });
  const selected = data.filter((i) => sel.has(i.id));
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  async function setStatus(i: Invoice, status: string) {
    if (status === "paid" && i.kind === "invoice") { await markPaid(i, payments); toast.success(`${i.number} marked as paid`); }
    else await supabase.from("invoices").update({ status }).eq("id", i.id);
    refresh();
  }
  async function bulk(action: "paid" | "send" | "download" | "delete" | "void") {
    if (!selected.length) return;
    if (action === "delete" && !(await appConfirm(`Delete ${selected.length} document(s)? This cannot be undone.`))) return;
    setBusy(true);
    let ok = 0; const errs: string[] = [];
    for (const i of selected) {
      try {
        if (action === "delete") { await supabase.from("payments").delete().eq("invoice_id", i.id); await supabase.from("invoices").delete().eq("id", i.id); ok++; }
        else if (action === "void") { await supabase.from("invoices").update({ status: "void" }).eq("id", i.id); ok++; }
        else if (action === "paid") { if (i.kind === "invoice" && i.status !== "paid") { await markPaid(i, payments); ok++; } }
        else if (action === "download") { await downloadInvoice(i, company, paidFor(i.id, payments)); ok++; }
        else { const r = await emailInvoice(send, i, company, paidFor(i.id, payments)); r.ok ? ok++ : errs.push(r.error ?? i.number); }
      } catch (e) { errs.push((e as Error).message); }
    }
    setBusy(false); setSel(new Set()); refresh();
    if (ok) toast.success(`${ok} document(s) updated`);
    if (errs.length) toast.error(errs.slice(0, 2).join(" · "));
  }
  async function duplicate(i: Invoice) {
    const prefix = i.kind === "quote" ? company?.quote_prefix || "Q-" : company?.invoice_prefix || "YEC-";
    const { id: _id, created_at: _c, number: _n, status: _s, sent_at: _st, paid_at: _p, ...rest } = i;
    await supabase.from("invoices").insert({ ...rest, number: nextNumber(prefix, data), status: "draft", issued_at: new Date().toISOString().slice(0, 10) });
    toast.success("Duplicated"); refresh();
  }

  return (
    <div>
      <PageTitle eyebrow="Finance" title="Quotes & Invoices" action={
        <div className="flex gap-2"><Button variant="ghost" onClick={() => setCreating("quote")} className="btn-outline-light"><FileText className="size-4" /> New quote</Button><Button variant="ghost" onClick={() => setCreating("invoice")} className="btn-gold"><Plus className="size-4" /> New invoice</Button></div>
      } />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[[FileCheck2, "Invoiced", money(sum(inv)), `${inv.length} invoices`], [CheckCircle2, "Paid", money(sum(inv.filter((i) => i.status === "paid"))), `${inv.filter((i) => i.status === "paid").length} paid`], [Clock3, "Outstanding", money(outstanding), "awaiting payment"], [BadgeDollarSign, "Overdue", money(overdue), `${inv.filter((i) => displayStatus(i) === "overdue").length} past due`]].map(([I, l, v, s]) => {
          const Icon = I as typeof FileText;
          return <Panel key={l as string} className="p-5"><Icon className="size-5 text-primary" /><p className="admin-label mt-3">{l as string}</p><p className="mt-1 font-display text-2xl text-foreground">{v as string}</p><p className="text-xs text-muted-foreground/50">{s as string}</p></Panel>;
        })}
      </div>
      <div className="mb-4 flex flex-wrap gap-2">{TABS.map((t) => <Button variant="ghost" key={t} onClick={() => { setTab(t); setSel(new Set()); }} className={`rounded-full border px-4 py-2 text-xs uppercase tracking-widest transition-all duration-500 ${tab === t ? "border-primary bg-primary text-primary-foreground text-foreground" : "border-primary/25 text-muted-foreground/70 hover:border-primary/60"}`}>{t === "all" ? "All" : t === "quote" || t === "invoice" ? t + "s" : t} <span className="opacity-60">({count(t)})</span></Button>)}</div>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <label className="relative min-w-[220px] flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/40" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search number, customer, email…" className="admin-input !mt-0 !pl-9" /></label>
        <label><span className="admin-label">From</span><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="admin-input !py-2" /></label>
        <label><span className="admin-label">To</span><input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="admin-input !py-2" /></label>
        <label><span className="admin-label">Sort</span><select value={sort} onChange={(e) => setSort(e.target.value)} className="admin-input !py-2"><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="amount">Highest amount</option><option value="due">Due soonest</option></select></label>
      </div>
      {sel.size > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-4 py-3 text-sm">
          <span className="font-medium text-foreground">{sel.size} selected</span>
          <Button variant="ghost" disabled={busy} onClick={() => bulk("send")} className="btn-outline-light !py-1.5"><Send className="size-4" /> Email</Button>
          <Button variant="ghost" disabled={busy} onClick={() => bulk("paid")} className="btn-outline-light !py-1.5"><CheckCircle2 className="size-4" /> Mark paid</Button>
          <Button variant="ghost" disabled={busy} onClick={() => bulk("download")} className="btn-outline-light !py-1.5"><Download className="size-4" /> Download PDFs</Button>
          <Button variant="ghost" disabled={busy} onClick={() => bulk("void")} className="btn-outline-light !py-1.5">Void</Button>
          <Button variant="ghost" disabled={busy} onClick={() => bulk("delete")} className="btn-outline-light !py-1.5 !text-destructive"><Trash2 className="size-4" /> Delete</Button>
          <Button variant="ghost" onClick={() => setSel(new Set())} className="ml-auto text-muted-foreground/60 hover:text-foreground"><X className="size-4" /></Button>
        </div>
      )}
      <Panel className="overflow-hidden">
        {isLoading ? <Empty text="Loading…" /> : rows.length === 0 ? <Empty text="No documents match." /> : (
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead className="text-left font-display text-[0.62rem] uppercase tracking-[0.2em] text-muted-foreground/50"><tr>
              <th className="w-10 px-4 py-4"><input type="checkbox" checked={rows.every((r) => sel.has(r.id))} onChange={(e) => setSel(e.target.checked ? new Set(rows.map((r) => r.id)) : new Set())} className="accent-primary" /></th>
              <th className="px-4 py-4">Number</th><th className="px-4 py-4">Customer</th><th className="px-4 py-4">Issued</th><th className="px-4 py-4">Due</th><th className="px-4 py-4 text-right">Total</th><th className="px-4 py-4 text-right">Balance</th><th className="px-4 py-4">Status</th><th className="px-4 py-4">Actions</th></tr></thead>
            <tbody>{rows.map((i) => {
              const st = displayStatus(i); const bal = i.kind === "invoice" ? Math.max(0, Number(i.total) - paidFor(i.id, payments)) : null;
              return (
                <tr key={i.id} className={`border-t border-primary/10 hover:bg-primary/5 ${sel.has(i.id) ? "bg-primary/5" : ""}`}>
                  <td className="px-4 py-3"><input type="checkbox" checked={sel.has(i.id)} onChange={() => toggle(i.id)} className="accent-primary" /></td>
                  <td className="px-4 py-3"><Link to="/admin/invoices/$id" params={{ id: i.id }} className="font-medium text-foreground hover:text-primary">{i.number}</Link><p className="text-[0.6rem] uppercase tracking-widest text-muted-foreground/45">{i.kind}{i.sent_at ? " · emailed" : ""}</p></td>
                  <td className="px-4 py-3"><p className="text-muted-foreground/85">{i.customer_name}</p><p className="text-xs text-muted-foreground/50">{i.customer_email}</p></td>
                  <td className="px-4 py-3 text-muted-foreground/60">{i.issued_at}</td>
                  <td className={`px-4 py-3 ${st === "overdue" ? "text-destructive" : "text-muted-foreground/60"}`}>{i.due_at || ","}</td>
                  <td className="px-4 py-3 text-right text-primary">{money(i.total)}</td>
                  <td className="px-4 py-3 text-right text-muted-foreground/70">{bal === null ? "," : money(bal)}</td>
                  <td className="px-4 py-3">
                    <select value={i.status} onChange={(e) => setStatus(i, e.target.value)} className={`rounded-full border bg-transparent px-2.5 py-1 text-[0.65rem] uppercase tracking-widest ${STATUS_STYLE[st] ?? ""}`}>
                      {(i.kind === "quote" ? ["draft", "sent", "accepted", "declined", "void"] : ["draft", "sent", "paid", "void"]).map((s) => <option key={s} value={s}>{s === "sent" && st === "overdue" ? "Overdue" : cap(s)}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3"><div className="flex gap-3 text-muted-foreground/55">
                    <Button variant="ghost" title="Email" onClick={async () => { const r = await emailInvoice(send, i, company, paidFor(i.id, payments)); r.ok ? toast.success(`Emailed to ${i.customer_email}`) : toast.error(r.error); refresh(); }} className="hover:text-primary"><Send className="size-4" /></Button>
                    <Button variant="ghost" title="Download PDF" onClick={() => downloadInvoice(i, company, paidFor(i.id, payments))} className="hover:text-primary"><Download className="size-4" /></Button>
                    {i.kind === "invoice" && i.status !== "paid" && <Button variant="ghost" title="Mark as paid" onClick={() => setStatus(i, "paid")} className="hover:text-success"><CheckCircle2 className="size-4" /></Button>}
                    <Button variant="ghost" title="Duplicate" onClick={() => duplicate(i)} className="hover:text-primary"><Copy className="size-4" /></Button>
                  </div></td>
                </tr>);
            })}</tbody>
          </table></div>
        )}
      </Panel>
      {creating && <DocEditor kind={creating} onClose={() => setCreating(null)} />}
    </div>
  );
}
