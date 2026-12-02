import { Button } from "@/components/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Plus, Search, X, Download, Upload, FileSpreadsheet, Trash2, ArrowUpDown } from "lucide-react";
import { LeadImport, downloadLeadTemplate } from "@/components/admin/LeadImport";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle, Panel, Empty, fmtDate } from "@/components/admin/ui";
import { useLeads, LEAD_STAGES, LEAD_SOURCES, money, cap, downloadCsv } from "@/lib/admin-data";
import { appAlert, appConfirm, appPrompt } from "@/components/ui/app-dialog";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/leads/")({ head: () => ({ meta: [{ title: "Leads | Yarra Admin" },{ name: "description", content: "Private Yarra Executive Cars leads management." },{ property: "og:title", content: "Leads | Yarra Admin" },{ property: "og:description", content: "Private Yarra Executive Cars leads management." },{ property: "og:type", content: "website" },{ name: "twitter:card", content: "summary" },{ name: "robots", content: "noindex, nofollow" }] }), component: Leads });

export const STAGE_STYLES: Record<string, string> = {
  new: "bg-primary/20 text-primary border-primary/40",
  contacted: "bg-muted/10 text-foreground border-border/30",
  quoted: "bg-muted/15 text-muted-foreground border-border/30",
  won: "bg-success/10 text-success border-success/30",
  lost: "bg-destructive/10 text-destructive border-destructive/30",
};

function Leads() {
  const qc = useQueryClient();
  const { data = [], isLoading } = useLeads();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [source, setSource] = useState("all");
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [adding, setAdding] = useState(false);
  const [importing, setImporting] = useState(false);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(0);
  const PER = 25;

  const filtered = useMemo(() => {
    const r = data.filter((l) =>
      (status === "all" || l.status === status) && (source === "all" || l.source === source) &&
      [l.name, l.email, l.phone, l.service, l.source, l.notes].join(" ").toLowerCase().includes(q.toLowerCase()));
    const by: Record<string, (a: typeof r[number], b: typeof r[number]) => number> = {
      newest: (a, b) => b.created_at.localeCompare(a.created_at),
      oldest: (a, b) => a.created_at.localeCompare(b.created_at),
      value: (a, b) => Number(b.estimated_value) - Number(a.estimated_value),
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return [...r].sort(by[sort]);
  }, [data, q, status, source, sort]);
  const pages = Math.max(1, Math.ceil(filtered.length / PER));
  const rows = filtered.slice(page * PER, page * PER + PER);
  const won = data.filter((l) => l.status === "won");
  const closed = won.length + data.filter((l) => l.status === "lost").length;

  const active = data.filter((l) => !["won", "lost"].includes(l.status));
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });

  async function bulkMove(stage: string) {
    if (!stage || !sel.size) return;
    const { error } = await supabase.from("leads").update({ status: stage }).in("id", [...sel]);
    if (error) return void toast.error("The selected leads could not be updated.");
    setSel(new Set());
    refresh();
  }
  async function bulkDelete() {
    if (!sel.size || !(await appConfirm(`Delete ${sel.size} lead(s)? This cannot be undone.`))) return;
    const ids = [...sel];
    const activities = await supabase.from("lead_activities").delete().in("lead_id", ids);
    if (activities.error) return void toast.error("Lead history could not be removed. Deletion stopped.");
    const bookings = await supabase.from("bookings").update({ lead_id: null }).in("lead_id", ids);
    if (bookings.error) return void toast.error("Linked bookings could not be updated. Deletion stopped.");
    const leads = await supabase.from("leads").delete().in("id", ids);
    if (leads.error) return void toast.error("The leads could not be deleted.");
    setSel(new Set());
    refresh();
  }
  async function setStage(id: string, s: string) {
    const result = await supabase.from("leads").update({ status: s, updated_at: new Date().toISOString() }).eq("id", id);
    if (result.error) return void toast.error("The lead stage could not be saved.");
    const activity = await supabase.from("lead_activities").insert({ lead_id: id, kind: "stage", body: `Stage changed to ${cap(s)}` });
    if (activity.error) toast.error("Stage saved, but its history entry could not be saved.");
    refresh();
  }
  const exportRows = (list: typeof data) => downloadCsv("leads.csv", list.map(({ id: _id, message_id: _m, ...r }) => r));
  function toggle(id: string) {
    const n = new Set(sel);
    n.has(id) ? n.delete(id) : n.add(id);
    setSel(n);
  }

  return (
    <div>
      <PageTitle eyebrow="Sales" title="Leads" action={
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={downloadLeadTemplate} className="btn-outline-light"><FileSpreadsheet className="size-4" /> CSV template</Button>
          <Button variant="ghost" onClick={() => setImporting(true)} className="btn-outline-light"><Upload className="size-4" /> Import CSV</Button>
          <Button variant="ghost" onClick={() => exportRows(filtered)} className="btn-outline-light"><Download className="size-4" /> Export</Button>
          <Button variant="ghost" onClick={() => setAdding(true)} className="btn-gold"><Plus className="size-4" /> New lead</Button>
        </div>
      } />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[["Total leads", String(data.length)], ["Active opportunities", String(active.length)], ["Pipeline value", money(active.reduce((s, l) => s + Number(l.estimated_value), 0))], ["Won value", money(won.reduce((s, l) => s + Number(l.estimated_value), 0))], ["Win rate", closed ? `${Math.round((won.length / closed) * 100)}%` : "0%"]].map(([l, v]) => (
          <Panel key={l} className="p-5"><p className="admin-label">{l}</p><p className="mt-2 font-display text-3xl text-foreground">{v}</p></Panel>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {["all", ...LEAD_STAGES].map((s) => (
          <Button variant="ghost" key={s} onClick={() => { setStatus(s); setPage(0); }} className={`rounded-full border px-4 py-1.5 text-xs uppercase tracking-widest transition-all duration-500 ${status === s ? "border-primary bg-primary/15 text-foreground" : "border-primary/20 text-muted-foreground/60 hover:border-primary/45"}`}>
            {s === "all" ? "All" : s} <span className="text-muted-foreground/45">({s === "all" ? data.length : data.filter((l) => l.status === s).length})</span>
          </Button>
        ))}
      </div>
      <div className="mb-5 flex flex-col gap-3 lg:flex-row">
        <div className="admin-input-wrap !mt-0 flex-1"><Search className="size-4 text-primary" /><input aria-label="Search leads" placeholder="Search name, service or source…" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} className="admin-input-bare" /></div>
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className="admin-input !mt-0 lg:w-44"><option value="all">All stages</option>{LEAD_STAGES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}</select>
        <select aria-label="Filter by source" value={source} onChange={(e) => setSource(e.target.value)} className="admin-input !mt-0 lg:w-44"><option value="all">All sources</option>{LEAD_SOURCES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}</select>
        <label className="admin-input-wrap !mt-0 lg:w-48"><ArrowUpDown className="size-4 text-primary" /><select aria-label="Sort leads" value={sort} onChange={(e) => setSort(e.target.value)} className="admin-input-bare"><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="value">Highest value</option><option value="name">Name A–Z</option></select></label>
      </div>
      {sel.size > 0 && (
        <div className="mb-4 flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/10 px-5 py-3 text-sm">
          <span className="text-foreground">{sel.size} selected</span>
          <select aria-label="Move selected leads" defaultValue="" onChange={(e) => bulkMove(e.target.value)} className="admin-input !mt-0 w-44 !py-1.5"><option value="" disabled>Move to stage</option>{LEAD_STAGES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}</select>
          <Button variant="ghost" onClick={() => exportRows(data.filter((l) => sel.has(l.id)))} className="btn-outline-light !py-1.5"><Download className="size-4" /> Export selected</Button>
          <Button variant="ghost" onClick={bulkDelete} className="inline-flex items-center gap-1 text-destructive hover:underline"><Trash2 className="size-4" /> Delete</Button>
          <Button variant="ghost" onClick={() => setSel(new Set())} className="ml-auto text-muted-foreground/60 hover:text-primary">Clear</Button>
        </div>
      )}
      <Panel className="overflow-hidden">
        {isLoading ? <Empty text="Loading…" /> : filtered.length === 0 ? <Empty text="No leads found." /> : (
          <div className="overflow-x-auto">
            <table className="admin-stack w-full text-sm">
              <thead className="text-left font-display text-[0.62rem] uppercase tracking-[0.2em] text-muted-foreground/50">
                <tr><th className="w-10 px-5 py-4"><input type="checkbox" aria-label="Select all leads" checked={rows.length > 0 && rows.every((r) => sel.has(r.id))} onChange={(e) => setSel(e.target.checked ? new Set(rows.map((r) => r.id)) : new Set())} className="accent-[var(--gold)]" /></th><th className="px-5 py-4">Lead</th><th className="px-5 py-4">Source</th><th className="px-5 py-4">Service</th><th className="px-5 py-4">Value</th><th className="px-5 py-4">Stage</th><th className="px-5 py-4">Received</th></tr>
              </thead>
              <tbody>
                {rows.map((l) => (
                  <tr key={l.id} className="border-t border-primary/10 transition-colors duration-500 hover:bg-primary/5">
                    <td className="px-5 py-4"><input type="checkbox" checked={sel.has(l.id)} onChange={() => toggle(l.id)} className="accent-[var(--gold)]" /></td>
                    <td className="px-5 py-4"><Link to="/admin/leads/$id" params={{ id: l.id }} className="text-foreground hover:text-primary">{l.name}</Link><p className="text-xs text-muted-foreground/50">{l.email}</p></td>
                    <td className="px-5 py-4 text-muted-foreground/70">{cap(l.source)}</td>
                    <td className="max-w-[14rem] truncate px-5 py-4 text-muted-foreground/70">{l.service || ","}</td>
                    <td className="px-5 py-4 text-primary">{money(l.estimated_value)}</td>
                    <td className="px-5 py-4"><select aria-label="Change stage" value={l.status} onChange={(e) => setStage(l.id, e.target.value)} className={`cursor-pointer rounded-full border px-3 py-1 text-[0.62rem] uppercase tracking-widest outline-none ${STAGE_STYLES[l.status] ?? ""}`}>{LEAD_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}</select></td>
                    <td className="px-5 py-4 text-xs text-muted-foreground/55">{fmtDate(l.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {filtered.length > PER && (
          <div className="flex items-center justify-between border-t border-primary/10 px-5 py-3 text-xs text-muted-foreground/60">
            <span>{page * PER + 1}–{Math.min(filtered.length, page * PER + PER)} of {filtered.length}</span>
            <div className="flex gap-2"><Button variant="ghost" disabled={page === 0} onClick={() => setPage(page - 1)} className="btn-outline-light !py-1 disabled:opacity-40">Previous</Button><Button variant="ghost" disabled={page >= pages - 1} onClick={() => setPage(page + 1)} className="btn-outline-light !py-1 disabled:opacity-40">Next</Button></div>
          </div>
        )}
      </Panel>
      {importing && <LeadImport existing={data} onClose={() => setImporting(false)} onDone={() => { setImporting(false); refresh(); }} />}
      {adding && <NewLead onClose={() => setAdding(false)} onSaved={() => { setAdding(false); refresh(); }} />}
    </div>
  );
}

function NewLead({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState({ name: "", email: "", phone: "", source: "phone", service: "", estimated_value: 0, notes: "" });
  const [busy, setBusy] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim()) return;
    setBusy(true);
    try {
      const { error } = await supabase.from("leads").insert({ ...f, name: f.name.trim(), email: f.email.trim(), estimated_value: Number(f.estimated_value) || 0 });
      if (error) { toast.error("The lead could not be saved. Your details have been kept."); return; }
      onSaved();
    } catch { toast.error("The lead could not be saved. Please try again."); }
    finally { setBusy(false); }
  }
  const inp = (k: keyof typeof f, label: string, type = "text") => (
    <label className="block"><span className="admin-label">{label}</span><input type={type} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="admin-input" /></label>
  );
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="admin-glass w-full max-w-lg space-y-4 rounded-lg p-8">
        <div className="flex items-center justify-between"><h2 className="font-display text-2xl text-foreground">New lead</h2><Button variant="ghost" type="button" onClick={onClose}><X className="size-5 text-muted-foreground/60" /></Button></div>
        {inp("name", "Name *")}
        <div className="grid gap-4 sm:grid-cols-2">{inp("email", "Email", "email")}{inp("phone", "Phone")}</div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="admin-label">Source</span><select value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })} className="admin-input">{LEAD_SOURCES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}</select></label>
          {inp("estimated_value", "Estimated value (AUD)", "number")}
        </div>
        {inp("service", "Service / enquiry")}
        <label className="block"><span className="admin-label">Notes</span><textarea rows={3} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} className="admin-input" /></label>
        <Button variant="ghost" disabled={busy} className="btn-gold w-full justify-center">Save lead</Button>
      </form>
    </div>
  );
}
