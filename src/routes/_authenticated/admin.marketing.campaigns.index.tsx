import { adminMeta } from "@/lib/admin-meta";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Plus, Search, Copy, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle, Panel, Empty } from "@/components/admin/ui";
import { useMktCampaigns, useMktSends, campaignStats } from "@/lib/marketing-data";
import { pct, STATUS_BADGE } from "@/lib/marketing";
import { createCampaign } from "@/components/admin/MarketingBits";
import { appAlert, appConfirm, appPrompt } from "@/components/ui/app-dialog";

export const Route = createFileRoute("/_authenticated/admin/marketing/campaigns/")({ head: () => adminMeta("Marketing campaigns"), component: Campaigns });

const TABS = ["all", "draft", "scheduled", "sending", "sent", "failed"] as const;

function Campaigns() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const camps = useMktCampaigns().data ?? [];
  const sends = useMktSends().data ?? [];
  const [tab, setTab] = useState<(typeof TABS)[number]>("all");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Set<string>>(new Set());

  const rows = useMemo(() => camps.filter((c) => (tab === "all" || c.status === tab) && (c.name + c.subject).toLowerCase().includes(q.toLowerCase())), [camps, tab, q]);
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });

  async function create() { const id = await createCampaign(); refresh(); navigate({ to: "/admin/marketing/campaigns/$id", params: { id } }); }
  async function duplicate(id: string) {
    const c = camps.find((x) => x.id === id); if (!c) return;
    const { error } = await supabase.from("mkt_campaigns").insert({ name: `${c.name} (copy)`, subject: c.subject, preheader: c.preheader, from_name: c.from_name, reply_to: c.reply_to, design: c.design, legacy_body: c.legacy_body, audience: c.audience });
    if (error) { toast.error("The campaign could not be duplicated."); return; }
    refresh();
  }
  async function del(ids: string[]) {
    if (!ids.length || !(await appConfirm(`Delete ${ids.length} campaign(s)? Their reports will be removed too.`))) return;
    const { error } = await supabase.from("mkt_campaigns").delete().in("id", ids); if (error) { toast.error("Campaigns could not be deleted."); return; } setSel(new Set()); refresh();
  }

  return (
    <div>
      <PageTitle eyebrow="Email marketing" title="Campaigns" action={<button onClick={create} className="btn-gold"><Plus className="size-4" /> Create campaign</button>} />
      <Panel className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-primary/10 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1">
            {TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={`rounded-full px-3.5 py-1.5 text-xs capitalize transition-all duration-500 ${tab === t ? "bg-primary text-primary-foreground text-foreground" : "text-muted-foreground/60 hover:bg-primary/10"}`}>{t} <span className="opacity-60">({t === "all" ? camps.length : camps.filter((c) => c.status === t).length})</span></button>)}
          </div>
          <div className="flex gap-2">
            {sel.size > 0 && <button onClick={() => del([...sel])} className="btn-outline-light text-destructive"><Trash2 className="size-4" /> Delete {sel.size}</button>}
            <label className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/40" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search campaigns" className="admin-input !pl-9" /></label>
          </div>
        </div>
        {rows.length === 0 ? <Empty text="No campaigns here yet." /> : (
          <div className="overflow-x-auto">
            <table className="admin-stack w-full text-sm">
              <thead><tr className="text-left text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground/50">
                <th className="w-10 px-4 py-3"><input type="checkbox" checked={sel.size === rows.length} onChange={(e) => setSel(e.target.checked ? new Set(rows.map((r) => r.id)) : new Set())} className="accent-[#306F91]" /></th>
                <th className="px-3 py-3">Campaign</th><th className="px-3 py-3">Status</th><th className="px-3 py-3 text-right">Recipients</th><th className="px-3 py-3 text-right">Opens</th><th className="px-3 py-3 text-right">Clicks</th><th className="px-3 py-3">Date</th><th className="px-3 py-3" />
              </tr></thead>
              <tbody>
                {rows.map((c) => {
                  const s = campaignStats(sends.filter((x) => x.campaign_id === c.id));
                  return (
                    <tr key={c.id} className="border-t border-primary/10 hover:bg-primary/5">
                      <td className="px-4 py-3"><input type="checkbox" checked={sel.has(c.id)} onChange={(e) => { const n = new Set(sel); if (e.target.checked) n.add(c.id); else n.delete(c.id); setSel(n); }} className="accent-[#306F91]" /></td>
                      <td className="px-3 py-3"><Link to="/admin/marketing/campaigns/$id" params={{ id: c.id }} className="text-foreground hover:text-primary">{c.name}</Link><p className="max-w-xs truncate text-xs text-muted-foreground/50">{c.subject || "No subject yet"}</p></td>
                      <td className="px-3 py-3"><span className={`rounded-full border px-2.5 py-0.5 text-[0.65rem] capitalize ${STATUS_BADGE[c.status] ?? ""}`}>{c.status}</span></td>
                      <td className="px-3 py-3 text-right text-muted-foreground/80">{s.sent || c.total_recipients || "-"}</td>
                      <td className="px-3 py-3 text-right text-muted-foreground/80">{s.sent ? `${pct(s.opened, s.sent)}%` : "-"}</td>
                      <td className="px-3 py-3 text-right text-muted-foreground/80">{s.sent ? `${pct(s.clicked, s.sent)}%` : "-"}</td>
                      <td className="px-3 py-3 text-xs text-muted-foreground/60">{c.sent_at ? `Sent ${format(new Date(c.sent_at), "d MMM yyyy")}` : c.scheduled_at && c.status === "scheduled" ? `Scheduled ${format(new Date(c.scheduled_at), "d MMM, h:mm a")}` : `Edited ${format(new Date(c.updated_at), "d MMM")}`}</td>
                      <td className="px-3 py-3"><div className="flex justify-end gap-2"><button title="Duplicate" onClick={() => duplicate(c.id)} className="text-muted-foreground/50 hover:text-primary"><Copy className="size-4" /></button><button title="Delete" onClick={() => del([c.id])} className="text-destructive/60 hover:text-destructive"><Trash2 className="size-4" /></button></div></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
