import { Button } from "@/components/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Search, Plus, ChevronLeft, ChevronRight, Phone, Mail, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle, Panel } from "@/components/admin/ui";
import { useLeads, LEAD_STAGES, LEAD_SOURCES, money, cap, type Lead } from "@/lib/admin-data";

export const Route = createFileRoute("/_authenticated/admin/pipeline")({ head: () => ({ meta: [{ title: "Pipeline | Yarra Admin" },{ name: "description", content: "Private Yarra Executive Cars pipeline management." },{ property: "og:title", content: "Pipeline | Yarra Admin" },{ property: "og:description", content: "Private Yarra Executive Cars pipeline management." },{ property: "og:type", content: "website" },{ name: "twitter:card", content: "summary" },{ name: "robots", content: "noindex, nofollow" }] }), component: Pipeline });

const PROB: Record<string, number> = { new: 0.1, contacted: 0.3, quoted: 0.6, won: 1, lost: 0 };
const ACCENT: Record<string, string> = { new: "bg-primary", contacted: "bg-muted", quoted: "bg-primary-bright", won: "bg-success", lost: "bg-destructive" };

const daysSince = (iso: string) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000));

function Pipeline() {
  const qc = useQueryClient();
  const { data = [] } = useLeads();
  const [over, setOver] = useState<string | null>(null);
  const [local, setLocal] = useState<Record<string, string>>({});
  const [q, setQ] = useState("");
  const [source, setSource] = useState("all");
  const [hideClosed, setHideClosed] = useState(false);
  const [adding, setAdding] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newValue, setNewValue] = useState("");
  const stageOf = (l: Lead) => local[l.id] ?? l.status;

  const list = useMemo(() => data.filter((l) => (source === "all" || l.source === source) &&
    [l.name, l.email, l.phone, l.service].join(" ").toLowerCase().includes(q.toLowerCase())), [data, q, source]);
  const stages = LEAD_STAGES.filter((s) => !hideClosed || !["won", "lost"].includes(s));

  const open = list.filter((l) => !["won", "lost"].includes(stageOf(l)));
  const openValue = open.reduce((s, l) => s + Number(l.estimated_value), 0);
  const forecast = list.reduce((s, l) => s + Number(l.estimated_value) * (PROB[stageOf(l)] ?? 0), 0);
  const won = list.filter((l) => stageOf(l) === "won").length;
  const closed = won + list.filter((l) => stageOf(l) === "lost").length;

  async function move(id: string, stage: string) {
    setLocal((m) => ({ ...m, [id]: stage }));
    await supabase.from("leads").update({ status: stage, updated_at: new Date().toISOString() }).eq("id", id);
    await supabase.from("lead_activities").insert({ lead_id: id, kind: "stage", body: `Moved to ${cap(stage)} on pipeline` });
    await qc.invalidateQueries({ queryKey: ["admin"] });
    setLocal((m) => { const n = { ...m }; delete n[id]; return n; });
  }
  function drop(stage: string, e: React.DragEvent) {
    e.preventDefault();
    setOver(null);
    const id = e.dataTransfer.getData("text/plain");
    if (id) move(id, stage);
  }
  async function quickAdd(stage: string, e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    await supabase.from("leads").insert({ name: newName.trim(), status: stage, source: "manual", estimated_value: Number(newValue) || 0 });
    setNewName(""); setNewValue(""); setAdding(null);
    qc.invalidateQueries({ queryKey: ["admin"] });
  }

  return (
    <div>
      <PageTitle eyebrow="Sales" title="Pipeline" />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[["Open deals", String(open.length)], ["Open value", money(openValue)], ["Weighted forecast", money(forecast)], ["Win rate", closed ? `${Math.round((won / closed) * 100)}%` : ","]].map(([l, v]) => (
          <Panel key={l} className="p-5"><p className="admin-label">{l}</p><p className="mt-2 font-display text-3xl text-foreground">{v}</p></Panel>
        ))}
      </div>

      <Panel className="mb-6 p-5">
        <p className="admin-label mb-3">Stage breakdown</p>
        <div className="flex h-3 overflow-hidden rounded-full bg-primary/10">
          {LEAD_STAGES.map((s) => { const n = list.filter((l) => stageOf(l) === s).length; return n ? <div key={s} title={`${cap(s)}: ${n}`} className={`${ACCENT[s]} transition-all duration-700`} style={{ width: `${(n / list.length) * 100}%` }} /> : null; })}
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground/65">
          {LEAD_STAGES.map((s) => <span key={s} className="flex items-center gap-1.5"><span className={`size-2.5 rounded-full ${ACCENT[s]}`} />{cap(s)} · {Math.round((PROB[s] ?? 0) * 100)}%</span>)}
        </div>
      </Panel>

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="admin-input-wrap !mt-0 flex-1"><Search className="size-4 text-primary" /><input aria-label="Search pipeline" placeholder="Search deals…" value={q} onChange={(e) => setQ(e.target.value)} className="admin-input-bare" /></div>
        <select aria-label="Filter by source" value={source} onChange={(e) => setSource(e.target.value)} className="admin-input !mt-0 lg:w-44"><option value="all">All sources</option>{LEAD_SOURCES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}</select>
        <label className="flex items-center gap-2 text-sm text-muted-foreground/70"><input type="checkbox" checked={hideClosed} onChange={(e) => setHideClosed(e.target.checked)} className="accent-[var(--gold)]" /> Hide won / lost</label>
      </div>
      <p className="mb-4 text-sm text-muted-foreground/60">Drag a card to another column, or use the arrows, to change its stage.</p>

      <div className="pipeline-board pb-4">
        {stages.map((stage) => {
          const items = list.filter((l) => stageOf(l) === stage);
          const idx = LEAD_STAGES.indexOf(stage);
          return (
            <div key={stage} onDragOver={(e) => { e.preventDefault(); setOver(stage); }} onDragLeave={() => setOver(null)} onDrop={(e) => drop(stage, e)}
              className={`admin-glass pipeline-column min-h-[60vh] rounded-lg border border-primary/20 p-3 transition-all duration-500 ${over === stage ? "ring-2 ring-primary/60" : ""}`}>
              <div className={`mb-3 h-1 rounded-full ${ACCENT[stage]}`} />
              <div className="mb-4 min-w-0 px-1">
                <p className="flex min-w-0 items-baseline gap-1.5 whitespace-nowrap font-display text-sm uppercase tracking-[0.08em] text-foreground"><span className="truncate">{stage}</span> <span className="shrink-0 text-muted-foreground/50">({items.length})</span></p>
                <p className="mt-1 truncate whitespace-nowrap text-xs text-primary">{money(items.reduce((s, l) => s + Number(l.estimated_value), 0))}</p>
              </div>
              {adding === stage ? (
                <form onSubmit={(e) => quickAdd(stage, e)} className="mb-3 space-y-2 rounded-lg border border-primary/30 bg-card/80 p-3">
                  <input autoFocus placeholder="Lead name" value={newName} onChange={(e) => setNewName(e.target.value)} className="admin-input !mt-0 !py-1.5 text-sm" />
                  <input type="number" placeholder="Value (AUD)" value={newValue} onChange={(e) => setNewValue(e.target.value)} className="admin-input !mt-0 !py-1.5 text-sm" />
                  <div className="flex gap-2"><Button variant="ghost" className="btn-gold !py-1.5 text-xs">Add</Button><Button variant="ghost" type="button" onClick={() => setAdding(null)} className="text-xs text-muted-foreground/60">Cancel</Button></div>
                </form>
              ) : (
                <Button variant="ghost" onClick={() => setAdding(stage)} className="mb-3 flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-primary/30 py-2 text-xs text-muted-foreground/60 transition-colors duration-500 hover:border-primary/60 hover:text-foreground"><Plus className="size-3.5" /> Add deal</Button>
              )}
              <div className="flex flex-col gap-3">
                {items.map((l) => {
                  const age = daysSince(l.updated_at);
                  return (
                    <div key={l.id} draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", l.id)}
                      className="min-w-0 cursor-grab overflow-hidden rounded-lg border border-primary/15 bg-card/70 p-3 shadow-sm transition-all duration-500 hover:-translate-y-0.5 hover:border-primary/45 active:cursor-grabbing">
                      <Link to="/admin/leads/$id" params={{ id: l.id }} className="block truncate font-medium text-foreground hover:text-primary">{l.name}</Link>
                      <p className="mt-1 truncate text-xs text-muted-foreground/55">{l.service || l.email || ","}</p>
                      <div className="mt-3 flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1.5 text-xs">
                        <span className="min-w-0 max-w-full truncate rounded-full border border-primary/20 px-2 py-0.5 uppercase tracking-wider text-muted-foreground/50">{l.source}</span>
                        <span className="shrink-0 whitespace-nowrap text-primary">{money(l.estimated_value)}</span>
                      </div>
                      <div className="mt-3 flex flex-nowrap items-center justify-between gap-1 border-t border-primary/10 pt-2 text-muted-foreground/55">
                        <span title={`${age} days in stage`} className={`flex min-w-0 shrink-0 items-center gap-1 whitespace-nowrap text-[0.65rem] ${age > 7 && !["won", "lost"].includes(stage) ? "text-destructive" : ""}`}><Clock className="size-3 shrink-0" /> {age}d</span>
                        <div className="flex shrink-0 items-center gap-0.5">
                          {l.phone && <a href={`tel:${l.phone}`} aria-label="Call" className="rounded-full p-1 hover:text-primary"><Phone className="size-3.5" /></a>}
                          {l.email && <a href={`mailto:${l.email}`} aria-label="Email" className="rounded-full p-1 hover:text-primary"><Mail className="size-3.5" /></a>}
                          <Button variant="ghost" size="icon" disabled={idx === 0} onClick={() => move(l.id, LEAD_STAGES[idx - 1] ?? stage)} aria-label="Previous stage" className="size-6 rounded-full p-1 [&_svg]:size-3.5 hover:bg-primary/10 hover:text-primary disabled:opacity-30"><ChevronLeft className="size-3.5" /></Button>
                          <Button variant="ghost" size="icon" disabled={idx === LEAD_STAGES.length - 1} onClick={() => move(l.id, LEAD_STAGES[idx + 1] ?? stage)} aria-label="Next stage" className="size-6 rounded-full p-1 [&_svg]:size-3.5 hover:bg-primary/10 hover:text-primary disabled:opacity-30"><ChevronRight className="size-3.5" /></Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
