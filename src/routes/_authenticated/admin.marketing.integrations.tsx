import { adminMeta } from "@/lib/admin-meta";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Save, RefreshCw, Zap, Download, Globe } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle, Panel } from "@/components/admin/ui";
import { ResendSettings } from "@/components/admin/ResendSettings";

export const Route = createFileRoute("/_authenticated/admin/marketing/integrations")({ head: () => adminMeta("Marketing integrations"), component: Integrations });

function Toggle({ on, onChange, label, desc, disabled }: { disabled?: boolean; on: boolean; onChange: (v: boolean) => void; label: string; desc: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-primary/10 py-4 first:border-0">
      <div><p className="text-sm text-foreground">{label}</p><p className="text-xs text-muted-foreground/55">{desc}</p></div>
      <button type="button" role="switch" aria-label={label} disabled={disabled} aria-checked={on} onClick={() => onChange(!on)} className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-500 ${on ? "bg-primary text-primary-foreground" : "bg-muted/20"}`}><span className={`absolute top-1 size-5 rounded-full bg-card shadow transition-all duration-500 ${on ? "left-6" : "left-1"}`} /></button>
    </div>
  );
}

function Integrations() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin", "mkt_settings"], queryFn: async () => (await supabase.from("mkt_settings").select("*").eq("id", 1).maybeSingle()).data });
  const [s, setS] = useState({ sync_bookings: true, sync_leads: true, sync_forms: true, default_from_name: "", default_reply_to: "" });
  useEffect(() => { if (data) setS({ sync_bookings: data.sync_bookings, sync_leads: data.sync_leads, sync_forms: data.sync_forms, default_from_name: data.default_from_name, default_reply_to: data.default_reply_to }); }, [data]);
  const [busy, setBusy] = useState(false);
  async function save(next = s) {
    if (busy) return;
    setBusy(true);
    const { error } = await supabase.from("mkt_settings").upsert({ id: 1, ...next, updated_at: new Date().toISOString() });
    setBusy(false);
    if (error) return void toast.error(error.message);
    setS(next);
    qc.invalidateQueries({ queryKey: ["admin", "mkt_settings"] }); toast.success("Saved");
  }
  const flip = (k: "sync_bookings" | "sync_leads" | "sync_forms") => (v: boolean) => { const n = { ...s, [k]: v }; void save(n); };

  return (
    <div>
      <PageTitle eyebrow="Email marketing" title="Integrations" />
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <Panel className="p-6">
            <div className="mb-4 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-foreground font-display text-lg font-bold text-foreground" style={{ background: "#111" }}>R</span><div><p className="font-display text-lg text-foreground">Resend - email sending</p><p className="text-xs text-muted-foreground/55">Sends your campaigns. Your sender email must be on a domain verified in Resend.</p></div></div>
            <ResendSettings />
          </Panel>
          <Panel className="p-6">
            <p className="font-display text-lg text-foreground">Campaign defaults</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label><span className="admin-label">Default sender name</span><input className="admin-input" value={s.default_from_name} onChange={(e) => setS({ ...s, default_from_name: e.target.value })} /></label>
              <label><span className="admin-label">Default reply-to</span><input className="admin-input" value={s.default_reply_to} onChange={(e) => setS({ ...s, default_reply_to: e.target.value })} placeholder="bookings@…" /></label>
            </div>
            <button disabled={busy} onClick={() => save()} className="btn-gold mt-4"><Save className="size-4" /> Save defaults</button>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel className="p-6">
            <p className="flex items-center gap-2 font-display text-lg text-foreground"><RefreshCw className="size-4 text-primary" /> Automatic contact sync</p>
            <p className="mb-2 text-xs text-muted-foreground/55">New people are added to your contacts automatically. Anyone who unsubscribed stays unsubscribed.</p>
            <Toggle disabled={busy} on={s.sync_bookings} onChange={flip("sync_bookings")} label="Website bookings" desc="Add everyone who makes a booking (tag: booking)." />
            <Toggle disabled={busy} on={s.sync_leads} onChange={flip("sync_leads")} label="New leads" desc="Add new leads from the CRM (tag: lead)." />
            <Toggle disabled={busy} on={s.sync_forms} onChange={flip("sync_forms")} label="Contact & footer forms" desc="Add people who send a website form (tag: form)." />
          </Panel>
          <Panel className="p-6">
            <p className="flex items-center gap-2 font-display text-lg text-foreground"><Globe className="size-4 text-primary" /> Tracking & unsubscribe</p>
            <p className="mt-2 text-sm text-muted-foreground/70">Open and click tracking, unsubscribe links and scheduled sending run on your server-hosted website address. They don't work on static hosting such as Crazy Domains.</p>
          </Panel>
          <div className="grid gap-4 sm:grid-cols-2">
            {[{ i: Download, t: "Mailchimp import", d: "Bring your Mailchimp audience across. For now, export a CSV from Mailchimp and import it under Audience." }, { i: Zap, t: "Zapier", d: "Connect thousands of apps." }].map((x) => (
              <Panel key={x.t} className="p-5 opacity-80"><x.i className="size-5 text-primary" /><p className="mt-2 font-display text-foreground">{x.t}</p><p className="mt-1 text-xs text-muted-foreground/55">{x.d}</p><span className="mt-3 inline-block rounded-full border border-primary/30 px-2.5 py-0.5 text-[0.65rem] text-primary">Coming soon</span></Panel>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
