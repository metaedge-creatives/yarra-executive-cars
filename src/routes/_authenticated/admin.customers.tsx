import { Button } from "@/components/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Download, Search, Users, Repeat, CircleDollarSign, TrendingUp, Upload, FileDown, FileText, X, Plus } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from "recharts";
import { PageTitle, Panel, Empty, fmtDate } from "@/components/admin/ui";
import { useBookings, useCustomerRows, useInvoices, useCompany, usePayments, buildCustomers, money, downloadCsv, CHART_COLORS, type Customer } from "@/lib/admin-data";
import { customerDocuments } from "@/lib/customer-documents";
import { paidFor } from "@/lib/invoice-actions";
import { InvoicePdfButton } from "@/components/admin/InvoicePdfButton";
import { DocEditor } from "@/components/admin/DocEditor";
import { CustomerImport, downloadCustomerTemplate } from "@/components/admin/CustomerImport";

export const Route = createFileRoute("/_authenticated/admin/customers")({ head: () => ({ meta: [{ title: "Customers | Yarra Admin" },{ name: "description", content: "Private Yarra Executive Cars customers management." },{ property: "og:title", content: "Customers | Yarra Admin" },{ property: "og:description", content: "Private Yarra Executive Cars customers management." },{ property: "og:type", content: "website" },{ name: "twitter:card", content: "summary" },{ name: "robots", content: "noindex, nofollow" }] }), component: Customers });

function Customers() {
  const { data = [], isLoading } = useBookings();
  const { data: imported = [] } = useCustomerRows();
  const qc = useQueryClient();
  const [showImport, setShowImport] = useState(false);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Customer | null>(null);
  const [creating, setCreating] = useState(false);
  const invoiceQuery = useInvoices();
  const companyQuery = useCompany();
  const paymentQuery = usePayments();
  const bookingIds = selected ? data.filter(b => selected.email ? b.email.trim().toLowerCase() === selected.email.trim().toLowerCase() : !b.email && b.name.trim().toLowerCase() === selected.name.trim().toLowerCase()).map(b => b.id) : [];
  const documents = selected ? customerDocuments(selected, invoiceQuery.data ?? [], bookingIds) : [];
  const all = useMemo(() => buildCustomers(data, imported), [data, imported]);
  const rows = all.filter((c) => [c.name, c.email, c.phone].join(" ").toLowerCase().includes(q.toLowerCase()));
  const total = all.reduce((s, c) => s + c.value, 0);
  const returning = all.filter((c) => c.type === "Returning").length;
  const top = all.slice(0, 8).map((c) => ({ label: c.name.split(" ")[0], value: Math.round(c.value) }));
  const mix = [{ label: "Returning", value: returning }, { label: "New", value: all.length - returning }];

  return (
    <div>
      {showImport && <CustomerImport existingEmails={all.map((c) => c.email).filter(Boolean)} onClose={() => setShowImport(false)} onDone={() => { setShowImport(false); qc.invalidateQueries({ queryKey: ["admin", "customers"] }); }} />}
      {selected && !creating && createPortal(<div className="admin-portal fixed inset-0 z-[100] flex justify-end bg-foreground/30 p-3 sm:p-5" onClick={() => setSelected(null)}>
        <section role="dialog" aria-modal="true" aria-label="Customer documents" className="h-full w-full max-w-xl overflow-y-auto rounded-lg bg-card p-5 text-foreground sm:p-8" onClick={e => e.stopPropagation()}>
          <div className="flex items-start justify-between gap-3"><div><h2 className="break-words font-display text-2xl">{selected.name}</h2><p className="break-all text-muted-foreground">{selected.email}</p></div><Button variant="ghost" size="icon" aria-label="Close customer documents" onClick={() => setSelected(null)}><X className="size-5" /></Button></div>
          <div className="my-6 flex items-center justify-between gap-3 border-b border-border pb-4"><h3 className="font-semibold">Quotes & invoices</h3><Button onClick={() => setCreating(true)}><Plus className="size-4" /> New invoice</Button></div>
          {invoiceQuery.isPending ? <p role="status">Loading documents...</p> : invoiceQuery.isError ? <div role="alert"><p>Documents could not be loaded.</p><Button onClick={() => void invoiceQuery.refetch()}>Try again</Button></div> : !documents.length ? <p className="text-muted-foreground">No documents for this customer.</p> : documents.map(inv => <div key={inv.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-4"><div><Link to="/admin/invoices/$id" params={{ id: inv.id }} className="font-semibold text-primary">{inv.number}</Link><p className="text-sm text-muted-foreground">{inv.kind} · {inv.issued_at} · {inv.status}</p><p>{money(inv.total)}</p></div><InvoicePdfButton invoice={inv} company={companyQuery.data} paid={paidFor(inv.id, paymentQuery.data ?? [])} disabled={companyQuery.isPending || companyQuery.isError || paymentQuery.isPending || paymentQuery.isError} /></div>)}
        </section>
      </div>, document.body)}
      {creating && selected && <DocEditor kind="invoice" customer={selected} onClose={() => { setCreating(false); setSelected(null); }} />}
      <PageTitle eyebrow="Relationships" title="Customers" action={
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={downloadCustomerTemplate} className="btn-outline-light"><FileDown className="size-4" /> CSV template</Button>
          <Button variant="ghost" onClick={() => setShowImport(true)} className="btn-gold"><Upload className="size-4" /> Import CSV</Button>
          <Button variant="ghost" onClick={() => downloadCsv("customers.csv", rows.map(({ key: _k, ...r }) => r))} className="btn-outline-light"><Download className="size-4" /> Export CSV</Button>
        </div>
      } />
      
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[[Users, "Customers", String(all.length)], [Repeat, "Returning", String(returning)], [CircleDollarSign, "Lifetime value", money(total)], [TrendingUp, "Average value", money(all.length ? total / all.length : 0)]].map(([Icon, l, v]) => {
          const I = Icon as typeof Users;
          return <Panel key={l as string} className="p-5"><I className="size-5 text-primary" /><p className="admin-label mt-3">{l as string}</p><p className="mt-1 font-display text-2xl text-foreground">{v as string}</p></Panel>;
        })}
      </div>
      <div className="mb-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel className="p-6"><p className="admin-label">Top customers by value</p>
          {top.length ? <div className="mt-4 h-64"><ResponsiveContainer><BarChart data={top}><CartesianGrid vertical={false} strokeDasharray="3 5" stroke="var(--primary)" /><XAxis dataKey="label" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip formatter={(v) => money(Number(v))} /><Bar dataKey="value" fill="var(--primary)" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div> : <Empty text="Appears once bookings arrive." />}
        </Panel>
        <Panel className="p-6"><p className="admin-label">Customer mix</p>
          <div className="mt-4 h-64"><ResponsiveContainer><PieChart><Pie data={mix} dataKey="value" nameKey="label" innerRadius={55} outerRadius={90} paddingAngle={4}>{mix.map((m, i) => <Cell key={m.label} fill={CHART_COLORS[i] ?? "var(--primary)"} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div>
        </Panel>
      </div>
      <div className="admin-input-wrap mb-4"><Search className="size-4 text-primary" /><input placeholder="Search customers…" value={q} onChange={(e) => setQ(e.target.value)} className="admin-input-bare" /></div>
      <Panel className="overflow-hidden">
        {isLoading ? <Empty text="Loading…" /> : rows.length === 0 ? <Empty text="No customers yet , they are built from bookings." /> : (
          <div className="overflow-x-auto"><table className="admin-stack w-full text-sm">
            <thead className="text-left font-display text-[0.62rem] uppercase tracking-[0.2em] text-muted-foreground/50"><tr><th className="px-5 py-4">Customer</th><th className="px-5 py-4">Phone</th><th className="px-5 py-4">Journeys</th><th className="px-5 py-4">Lifetime value</th><th className="px-5 py-4">Last booking</th><th className="px-5 py-4">Type</th><th className="px-5 py-4">Documents</th></tr></thead>
            <tbody>{rows.map((c) => (
              <tr key={c.key} className="border-t border-primary/10 hover:bg-primary/5">
                <td className="px-5 py-4"><p className="text-foreground">{c.name}</p><a href={`mailto:${c.email}`} className="text-xs text-muted-foreground/50 hover:text-primary">{c.email}</a></td>
                <td className="px-5 py-4 text-muted-foreground/70">{c.phone || ","}</td>
                <td className="px-5 py-4 text-muted-foreground/70">{c.bookings}</td>
                <td className="px-5 py-4 text-primary">{money(c.value)}</td>
                <td className="px-5 py-4 text-xs text-muted-foreground/55">{fmtDate(c.last)}</td>
                <td className="px-5 py-4"><span className="rounded-full border border-primary/25 px-3 py-1 text-[0.62rem] uppercase tracking-widest text-muted-foreground/70">{c.type}</span></td>
                <td className="px-5 py-4"><Button variant="ghost" aria-label={`Documents for ${c.name}`} onClick={() => setSelected(c)}><FileText className="size-4" /> Documents</Button></td>
              </tr>))}</tbody>
          </table></div>
        )}
      </Panel>
    </div>
  );
}
