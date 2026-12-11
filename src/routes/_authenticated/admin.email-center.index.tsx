import { adminMeta } from "@/lib/admin-meta";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Trash2, Mail, CheckCircle2, XCircle, BellRing, Inbox, LayoutTemplate, Plus, Pencil, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Panel, Empty } from "@/components/admin/ui";
import { NOTIFICATION_EVENTS, newBlock, DEFAULT_STYLE, parseDesign, renderBlocks, SAMPLE_DATA, RECIPIENT_DEFAULTS, splitEmails, resolveRecipients, type NotifSettings } from "@/lib/email-design";
import { BUILTINS } from "@/lib/email-builtins";
import { appAlert, appConfirm, appPrompt } from "@/components/ui/app-dialog";

export const Route = createFileRoute("/_authenticated/admin/email-center/")({ head: () => adminMeta("Email center"), component: EmailCenter });

const SETTINGS_KEY = "email_notifications";

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-500 ${on ? "bg-primary text-primary-foreground" : "bg-muted/20"}`}>
      <span className={`absolute top-1 size-5 rounded-full bg-card shadow transition-all duration-500 ${on ? "left-6" : "left-1"}`} />
    </button>
  );
}

function EmailCenter() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"sent" | "notifications" | "templates">("templates");
  const { data: templates = [], isSuccess: tplLoaded } = useQuery({
    queryKey: ["admin", "email_templates"],
    queryFn: async () => (await supabase.from("email_templates").select("*").order("created_at")).data ?? [],
  });
  const { data: content } = useQuery({
    queryKey: ["admin", "email_center_settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_content").select("key,value").in("key", [SETTINGS_KEY, "notify_form_emails", "notify_booking_emails"]);
      const m = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
      let s: NotifSettings = {};
      try { s = JSON.parse(m[SETTINGS_KEY] || "{}"); } catch { /* empty */ }
      return { settings: s, lists: { main: splitEmails(m["notify_form_emails"] ?? RECIPIENT_DEFAULTS.notify_form_emails), booking: splitEmails(m["notify_booking_emails"] ?? RECIPIENT_DEFAULTS.notify_booking_emails) } };
    },
  });
  const { data: log = [] } = useQuery({
    queryKey: ["admin", "email_log"],
    queryFn: async () => (await supabase.from("email_log").select("*").order("created_at", { ascending: false }).limit(300)).data ?? [],
  });
  const seeded = useRef(false);
  useEffect(() => {
    if (seeded.current || !tplLoaded) return;
    seeded.current = true;
    const missing = Object.entries(BUILTINS).filter(([n]) => !templates.some((t) => t.name === n));
    if (missing.length) void supabase.from("email_templates").insert(missing.map(([name, b]) => ({ name, subject: b.subject, body: JSON.stringify(b.design()) }))).then(() => qc.invalidateQueries({ queryKey: ["admin", "email_templates"] }));
  }, [templates, tplLoaded, qc]);
  const [settings, setSettings] = useState<NotifSettings>({});
  const [saved, setSaved] = useState("");
  useEffect(() => { if (content) setSettings(content.settings); }, [content]);

  const byName = (n: string) => templates.find((t) => t.name === n)?.id;
  const stateOf = (k: string, tpl: string) => ({ on: settings[k]?.on ?? true, templateId: settings[k]?.templateId ?? byName(tpl) });
  const onCount = NOTIFICATION_EVENTS.filter((e) => stateOf(e.key, e.template).on).length;

  const flash = (t: string) => { setSaved(t); setTimeout(() => setSaved(""), 2500); };
  async function persist(next: NotifSettings) {
    setSettings(next);
    await supabase.from("site_content").upsert({ key: SETTINGS_KEY, value: JSON.stringify(next), updated_at: new Date().toISOString() });
    qc.invalidateQueries({ queryKey: ["admin", "email_center_settings"] });
    flash("Saved");
  }
  async function createTemplate() {
    const design = { v: 2, preheader: "", style: DEFAULT_STYLE, blocks: [newBlock("header"), newBlock("heading"), newBlock("text"), newBlock("footer")] };
    const { data } = await supabase.from("email_templates").insert({ name: "Untitled template", subject: "", body: JSON.stringify(design) }).select("id").single();
    qc.invalidateQueries({ queryKey: ["admin", "email_templates"] });
    if (data) navigate({ to: "/admin/email-center/$id", params: { id: data.id } });
  }

  const stats = [
    { icon: Mail, value: String(log.length), label: "Total emails" },
    { icon: CheckCircle2, value: String(log.filter((l) => l.status === "sent" && l.created_at.startsWith(new Date().toISOString().slice(0, 10))).length), label: "Sent today" },
    { icon: XCircle, value: String(log.filter((l) => l.status === "failed").length), label: "Failed" },
    { icon: BellRing, value: `${onCount}/${NOTIFICATION_EVENTS.length}`, label: "Notifications on" },
  ];
  const groups = [...new Set(NOTIFICATION_EVENTS.map((e) => e.group))];
  const input = "w-full rounded-xl border border-primary/25 bg-card px-4 py-2.5 text-sm text-foreground outline-none transition-colors duration-500 focus:border-primary";

  return (
    <div>
      <div className="mb-8">
        <p className="font-display text-[0.65rem] uppercase tracking-[0.28em] text-primary">Communication</p>
        <h1 className="mt-2 font-display text-3xl text-foreground sm:text-4xl">Email center</h1>
        <p className="mt-2 text-sm text-muted-foreground/60">Every email the portal sends, which actions send them, and how they look.</p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Panel key={s.label} className="flex items-center gap-4 p-6">
            <span className="grid size-12 place-items-center rounded-2xl bg-primary/15 text-primary"><s.icon className="size-5" /></span>
            <div><p className="font-display text-3xl text-foreground">{s.value}</p><p className="text-sm text-muted-foreground/60">{s.label}</p></div>
          </Panel>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="grid w-full min-w-0 grid-cols-3 rounded-2xl border border-primary/15 bg-primary/[0.06] p-1 sm:inline-flex sm:w-auto">
          {([["sent", "Sent emails", Inbox], ["notifications", "Notifications", BellRing], ["templates", "Templates", LayoutTemplate]] as const).map(([k, l, I]) => (
            <button key={k} onClick={() => setTab(k)} className={`inline-flex min-w-0 flex-wrap items-center justify-center gap-2 rounded-xl px-2 py-2 text-sm transition-all duration-500 sm:px-4 ${tab === k ? "bg-card text-foreground shadow-sm" : "text-muted-foreground/65 hover:text-foreground"}`}>
              <I className="size-4" />{l}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          {saved && <span className="inline-flex items-center gap-1.5 text-sm text-primary"><CheckCircle2 className="size-4" />{saved}</span>}
          {tab === "templates" && <button onClick={createTemplate} className="btn-gold"><Plus className="size-4" /> New template</button>}
        </div>
      </div>


      {tab === "sent" && (
        log.length === 0 ? <Panel><Empty text="No emails sent yet. Connect Resend in Settings → Email (Resend) and emails will appear here." /></Panel> : (
          <Panel className="overflow-x-auto">
            <table className="admin-stack w-full text-sm">
              <thead><tr className="text-left text-xs uppercase tracking-wider text-muted-foreground/50"><th className="px-5 py-3">When</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">To</th><th className="px-5 py-3">Subject</th><th className="px-5 py-3">Status</th></tr></thead>
              <tbody>{log.map((l) => (
                <tr key={l.id} className="border-t border-primary/10">
                  <td className="whitespace-nowrap px-5 py-3 text-muted-foreground/60">{new Date(l.created_at).toLocaleString("en-AU", { dateStyle: "medium", timeStyle: "short" })}</td>
                  <td className="px-5 py-3 text-muted-foreground/75">{NOTIFICATION_EVENTS.find((e) => e.key === l.event)?.title ?? ({ document: "Invoice / quote / receipt", test: "Test email", password_reset: "Password reset code" } as Record<string, string>)[l.event] ?? l.event}</td>
                  <td className="px-5 py-3 text-foreground">{l.to_email}</td>
                  <td className="max-w-xs truncate px-5 py-3 text-muted-foreground/75">{l.subject}</td>
                  <td className="px-5 py-3">{l.status === "sent" ? <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs text-primary">Sent</span> : <span title={l.error ?? ""} className="rounded-full bg-destructive/15 px-2.5 py-0.5 text-xs text-destructive">Failed</span>}{l.status !== "sent" && l.error && <p className="mt-1 max-w-xs text-xs text-destructive/80">{l.error}</p>}</td>
                </tr>))}</tbody>
            </table>
          </Panel>
        )
      )}

      {tab === "notifications" && (
        <div className="space-y-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <RecipientList k="notify_form_emails" title="Main notification emails" desc="These addresses get EVERY staff notification: bookings, website forms, live chat and payments." onSaved={() => qc.invalidateQueries({ queryKey: ["admin", "email_center_settings"] })} />
            <RecipientList k="notify_booking_emails" title="Booking-only emails" desc="These addresses get the new booking alert only (on top of the main list)." onSaved={() => qc.invalidateQueries({ queryKey: ["admin", "email_center_settings"] })} />
          </div>
          {groups.map((g) => (
            <div key={g}>
              <p className="mb-3 font-display text-xs uppercase tracking-[0.22em] text-muted-foreground/55">{g}</p>
              <Panel className="divide-y divide-primary/10">
                {NOTIFICATION_EVENTS.filter((e) => e.group === g).map((e) => {
                  const st = stateOf(e.key, e.template);
                  return (
                    <div key={e.key} className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center">
                      <div className="flex-1">
                        <p className="flex flex-wrap items-center gap-2 font-display text-lg text-foreground">{e.title}
                          <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[0.65rem] font-sans text-primary">{e.to}</span></p>
                        <p className="mt-1 text-sm text-muted-foreground/60">{e.desc}</p>
                      </div>
                      {(() => { const r = resolveRecipients(e.key, content?.lists ?? { main: [], booking: [] }, settings[e.key]?.recipients); return (
                        <Link to="/admin/email-center/notifications/$key" params={{ key: e.key }} className="btn-outline-light whitespace-nowrap"><Users className="size-4" /> {r.admin ? `${r.list.length} recipient${r.list.length === 1 ? "" : "s"}` : `Customer${r.list.length ? ` + ${r.list.length}` : ""}`}{r.isCustom && <span className="text-[0.6rem] text-primary">custom</span>}</Link>); })()}
                      <select value={st.templateId ?? ""} onChange={(ev) => persist({ ...settings, [e.key]: { ...st, templateId: ev.target.value } })}
                        className="h-11 w-full rounded-xl border border-primary/25 bg-card px-3 text-sm text-foreground outline-none lg:w-64">
                        {templates.map((t) => <option key={t.id} value={t.id}>{t.name}{t.name === e.template ? " (default)" : ""}</option>)}
                      </select>
                      {st.templateId && <Link to="/admin/email-center/$id" params={{ id: st.templateId }} className="btn-outline-light"><Pencil className="size-4" /> Edit</Link>}
                      <Toggle on={st.on} onChange={(v) => persist({ ...settings, [e.key]: { ...st, on: v } })} />
                    </div>
                  );
                })}
              </Panel>
            </div>
          ))}
        </div>
      )}

      {tab === "templates" && (
        templates.length === 0 ? <Panel><Empty text="No templates yet." /></Panel> : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {templates.map((t) => {
              const html = renderBlocks(parseDesign(t.body), SAMPLE_DATA);
              return (
                <Panel key={t.id} className="overflow-hidden">
                  <div className="relative h-44 overflow-hidden bg-[#EEF4F7]">
                    <iframe title={t.name} srcDoc={html} className="pointer-events-none absolute left-0 top-0 h-[700px] w-[200%] origin-top-left scale-50 border-0" tabIndex={-1} />
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-display text-lg text-foreground">{t.name}</p>
                      {BUILTINS[t.name] && <span className="shrink-0 rounded-full bg-primary/15 px-2.5 py-0.5 text-[0.65rem] text-primary">Built-in</span>}
                    </div>
                    <p className="mt-1 truncate text-sm text-muted-foreground/60">{t.subject || "No subject"}</p>
                    <Link to="/admin/email-center/$id" params={{ id: t.id }} className="btn-gold mt-4 w-full justify-center"><Pencil className="size-4" /> Edit</Link>
                  </div>
                </Panel>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function RecipientList({ k, title, desc, onSaved }: { k: "notify_form_emails" | "notify_booking_emails"; title: string; desc: string; onSaved?: () => void }) {
  const [list, setList] = useState<string[]>([]);
  const [add, setAdd] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => {
    void supabase.from("site_content").select("value").eq("key", k).maybeSingle().then(({ data }) =>
      setList(splitEmails(data ? data.value : RECIPIENT_DEFAULTS[k])));
  }, [k]);
  async function save(next: string[]) {
    setList(next);
    await supabase.from("site_content").upsert({ key: k, value: next.join(", "), updated_at: new Date().toISOString() });
    onSaved?.(); setMsg("Saved"); setTimeout(() => setMsg(""), 2000);
  }
  function onAdd() {
    const v = add.trim().toLowerCase();
    if (!EMAIL_RE.test(v)) return void appAlert("Please enter a valid email address.");
    if (!list.includes(v)) void save([...list, v]);
    setAdd("");
  }
  return (
    <Panel className="min-w-0 p-6">
      <p className="flex items-center gap-2 font-display text-base text-foreground">{title}{msg && <span className="text-xs text-primary">{msg}</span>}</p>
      <p className="mt-1 text-xs text-muted-foreground/55">{desc}</p>
      <ul className="mt-4 space-y-2">
        {list.map((e, i) => (
          <li key={e} className="flex items-center gap-2 rounded-xl border border-primary/20 bg-card px-3 py-2">
            <input defaultValue={e} onBlur={(ev) => { const v = ev.target.value.trim().toLowerCase(); if (v === e) return; if (!EMAIL_RE.test(v)) { ev.target.value = e; return void appAlert("Please enter a valid email address."); } const n = [...list]; n[i] = v; void save([...new Set(n)]); }}
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none" />
            <button type="button" onClick={() => save(list.filter((x) => x !== e))} aria-label={`Remove ${e}`} className="text-muted-foreground/50 transition-colors duration-500 hover:text-destructive"><Trash2 className="size-4" /></button>
          </li>
        ))}
        {list.length === 0 && <li className="text-xs text-muted-foreground/50">No addresses in this list.</li>}
      </ul>
      <div className="mt-3 flex gap-2">
        <input value={add} onChange={(e) => setAdd(e.target.value)} onKeyDown={(e) => e.key === "Enter" && onAdd()} placeholder="Add another email" className="min-w-0 flex-1 rounded-xl border border-primary/25 bg-card px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary" />
        <button type="button" onClick={onAdd} className="btn-gold"><Plus className="size-4" /> Add</button>
      </div>
    </Panel>
  );
}
