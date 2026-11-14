import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowLeft, Plus, Trash2, RotateCcw, Mail, UserRound } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle, Panel, Empty } from "@/components/admin/ui";
import { NOTIFICATION_EVENTS, RECIPIENT_DEFAULTS, splitEmails, resolveRecipients, type NotifSettings } from "@/lib/email-design";

export const Route = createFileRoute("/_authenticated/admin/email-center/notifications/$key")({
  head: () => ({ meta: [{ title: "Notification recipients | Yarra Admin" }] }),
  component: Recipients,
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Recipients() {
  const { key } = Route.useParams();
  const qc = useQueryClient();
  const ev = NOTIFICATION_EVENTS.find((e) => e.key === key);
  const { data } = useQuery({
    queryKey: ["admin", "email_center_settings", "recipients"],
    queryFn: async () => {
      const { data } = await supabase.from("site_content").select("key,value").in("key", ["email_notifications", "notify_form_emails", "notify_booking_emails"]);
      const m = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
      let s: NotifSettings = {};
      try { s = JSON.parse(m["email_notifications"] || "{}"); } catch { /* empty */ }
      return { settings: s, lists: { main: splitEmails(m["notify_form_emails"] ?? RECIPIENT_DEFAULTS.notify_form_emails), booking: splitEmails(m["notify_booking_emails"] ?? RECIPIENT_DEFAULTS.notify_booking_emails) } };
    },
  });
  const { data: log = [] } = useQuery({
    queryKey: ["admin", "email_log", key],
    queryFn: async () => (await supabase.from("email_log").select("*").eq("event", key).order("created_at", { ascending: false }).limit(30)).data ?? [],
  });
  const [list, setList] = useState<string[]>([]);
  const [add, setAdd] = useState("");
  const r = data && ev ? resolveRecipients(key, data.lists, data.settings[key]?.recipients) : null;
  useEffect(() => { if (r) setList(r.list); }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ev) return <Panel><Empty text="Notification not found." /></Panel>;

  async function save(next: string[] | undefined) {
    const s = { ...(data?.settings ?? {}) };
    s[key] = { on: s[key]?.on ?? true, templateId: s[key]?.templateId, recipients: next };
    const { error } = await supabase.from("site_content").upsert({ key: "email_notifications", value: JSON.stringify(s), updated_at: new Date().toISOString() });
    if (error) return void toast.error(error.message);
    toast.success(next ? "Recipients saved" : "Reset to default lists");
    qc.invalidateQueries({ queryKey: ["admin", "email_center_settings"] });
  }
  function onAdd() {
    const v = add.trim().toLowerCase();
    if (!EMAIL_RE.test(v)) return void toast.error("Please enter a valid email address");
    if (!list.includes(v)) { const n = [...list, v]; setList(n); void save(n); }
    setAdd("");
  }
  function remove(e: string) { const n = list.filter((x) => x !== e); setList(n); void save(n); }

  return (
    <div className="max-w-3xl">
      <Link to="/admin/email-center" className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground/70 hover:text-primary"><ArrowLeft className="size-4" /> Email center</Link>
      <PageTitle eyebrow={`${ev.group} notification`} title={ev.title} />
      <Panel className="p-6">
        <p className="text-sm text-muted-foreground/70">{ev.desc}</p>
        <p className="admin-label mt-6">Who receives this email</p>
        {!r?.admin && (
          <div className="mt-3 flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2.5 text-sm text-foreground"><UserRound className="size-4 text-primary" /> The customer (always)</div>
        )}
        <ul className="mt-2 space-y-2">
          {list.map((e) => (
            <li key={e} className="flex items-center gap-3 rounded-xl border border-primary/20 bg-card px-3 py-2.5">
              <Mail className="size-4 text-primary" /><span className="min-w-0 flex-1 truncate text-sm text-foreground">{e}</span>
              {!r?.isCustom && data && <span className="text-[0.65rem] text-muted-foreground/50">{data.lists.booking.includes(e) && !data.lists.main.includes(e) ? "Booking list" : "Main list"}</span>}
              <button onClick={() => remove(e)} aria-label={`Remove ${e}`} className="text-muted-foreground/50 transition-colors duration-500 hover:text-destructive"><Trash2 className="size-4" /></button>
            </li>))}
          {list.length === 0 && <li className="text-xs text-muted-foreground/50">{r?.admin ? "Nobody - add at least one email or this alert won't be sent." : "No extra copies."}</li>}
        </ul>
        <div className="mt-3 flex gap-2">
          <input value={add} onChange={(e) => setAdd(e.target.value)} onKeyDown={(e) => e.key === "Enter" && onAdd()} placeholder={r?.admin ? "Add an email" : "Send a copy to…"} className="admin-input !mt-0 flex-1" />
          <button onClick={onAdd} className="btn-gold"><Plus className="size-4" /> Add</button>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-primary/10 pt-4 text-xs text-muted-foreground/60">
          {r?.isCustom ? <>This notification uses its own list. <button onClick={() => void save(undefined)} className="inline-flex items-center gap-1 text-primary hover:underline"><RotateCcw className="size-3.5" /> Reset to default lists</button></>
            : r?.admin ? "Using the default lists from Email center → Notifications. Any change here makes a custom list for this notification only." : "Add addresses to get a copy of what the customer receives."}
        </div>
      </Panel>
      <Panel className="mt-6 overflow-hidden"><p className="admin-label px-6 pt-6">Recent sends of this notification</p>
        {log.length === 0 ? <Empty text="Not sent yet." /> : log.map((l) => (
          <div key={l.id} className="flex items-center gap-3 border-t border-primary/10 px-6 py-3 text-sm first-of-type:mt-3">
            <span className="w-40 shrink-0 text-xs text-muted-foreground/55">{new Date(l.created_at).toLocaleString("en-AU", { dateStyle: "medium", timeStyle: "short" })}</span>
            <span className="min-w-0 flex-1 truncate text-foreground">{l.to_email}</span>
            {l.status === "sent" ? <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs text-primary">Sent</span> : <span title={l.error ?? ""} className="rounded-full bg-destructive/15 px-2.5 py-0.5 text-xs text-destructive">Failed</span>}
          </div>))}
      </Panel>
    </div>
  );
}
