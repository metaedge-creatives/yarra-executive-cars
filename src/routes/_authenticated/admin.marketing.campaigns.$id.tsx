import { adminMeta } from "@/lib/admin-meta";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { apiOrigin } from "@/lib/api-base";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { ArrowLeft, Save, Send, CalendarClock, Users, Mail, Type, LayoutTemplate, CheckCircle2, AlertTriangle, X, Loader2, MailOpen, MousePointerClick, UserX, Ban, Eye } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Panel, Empty } from "@/components/admin/ui";
import { EmailDesigner, inputCls as input, lblCls as lbl } from "@/components/admin/EmailDesigner";
import { renderBlocks, type EmailDesign } from "@/lib/email-design";
import { NEWSLETTERS } from "@/lib/email-newsletters";
import { campaignDesign, resolveAudience, groupContacts, pct, MERGE_TAGS, SAMPLE_CONTACT, STATUS_BADGE, type Audience } from "@/lib/marketing";
import { useAudienceCtx, useMktTemplates, campaignStats } from "@/lib/marketing-data";
import { Thumb } from "@/components/admin/MarketingBits";
import { sendCampaignTest, startCampaign, sendCampaignBatch } from "@/lib/marketing.functions";
import { appAlert, appConfirm, appPrompt } from "@/components/ui/app-dialog";

export const Route = createFileRoute("/_authenticated/admin/marketing/campaigns/$id")({ head: () => adminMeta("Campaign editor"), component: CampaignPage });

function CampaignPage() {
  const { id } = Route.useParams();
  const { data: c, refetch } = useQuery({ queryKey: ["admin", "mkt_campaign", id], queryFn: async () => (await supabase.from("mkt_campaigns").select("*").eq("id", id).maybeSingle()).data });
  const [view, setView] = useState<"edit" | "report" | null>(null);
  if (c === undefined) return <p className="py-20 text-center text-sm text-muted-foreground/50">Loading…</p>;
  if (!c) return <Empty text="Campaign not found." />;
  const done = c.status === "sent" || c.status === "sending";
  const v = view ?? (done ? "report" : "edit");
  return v === "report" ? <Report id={id} onEdit={done ? undefined : () => setView("edit")} refetch={refetch} /> : <Builder id={id} onReport={() => setView("report")} />;
}

function Builder({ id, onReport }: { id: string; onReport: () => void }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const ctx = useAudienceCtx();
  const myTemplates = useMktTemplates().data ?? [];
  const { data: c } = useQuery({ queryKey: ["admin", "mkt_campaign", id], queryFn: async () => (await supabase.from("mkt_campaigns").select("*").eq("id", id).maybeSingle()).data });
  const { data: provider } = useQuery({ queryKey: ["admin", "email_provider", "sender"], queryFn: async () => (await supabase.from("email_provider_settings").select("from_email,from_name").eq("id", 1).maybeSingle()).data });
  const [f, setF] = useState<{ name: string; subject: string; preheader: string; from_name: string; reply_to: string; audience: Audience } | null>(null);
  const [design, setDesign] = useState<EmailDesign | null>(null);
  const [open, setOpen] = useState<"to" | "from" | "subject" | "content" | null>("to");
  const [picker, setPicker] = useState(false);
  const [testTo, setTestTo] = useState("");
  const [schedAt, setSchedAt] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const test = useServerFn(sendCampaignTest), start = useServerFn(startCampaign), batch = useServerFn(sendCampaignBatch);

  useEffect(() => {
    if (c && !f) {
      setF({ name: c.name, subject: c.subject, preheader: c.preheader, from_name: c.from_name, reply_to: c.reply_to, audience: (c.audience as Audience) ?? { all: true } });
      setDesign(campaignDesign(c));
      if (c.scheduled_at) setSchedAt(format(new Date(c.scheduled_at), "yyyy-MM-dd'T'HH:mm"));
    }
  }, [c, f]);

  const recipients = useMemo(() => (ctx && f ? resolveAudience(f.audience, ctx) : []), [ctx, f]);
  if (!c || !f || !design) return <p className="py-20 text-center text-sm text-muted-foreground/50">Loading…</p>;

  const aud = f.audience;
  const setAud = (a: Audience) => setF({ ...f, audience: a });
  const toggle = (key: "groups" | "exclude", gid: string) => { const cur = new Set(aud[key] ?? []); if (cur.has(gid)) cur.delete(gid); else cur.add(gid); setAud({ ...aud, [key]: [...cur] }); };

  const checks = [
    { ok: recipients.length > 0, label: `To: ${recipients.length} subscribed contact${recipients.length === 1 ? "" : "s"}`, step: "to" as const },
    { ok: !!f.from_name && !!provider?.from_email, label: provider?.from_email ? `From: ${f.from_name} <${provider.from_email}>` : "From: sender email not set up (Integrations)", step: "from" as const },
    { ok: !!f.subject.trim(), label: f.subject ? `Subject: ${f.subject}` : "Subject: not written yet", step: "subject" as const },
    { ok: design.blocks.length > 1, label: `Content: ${design.blocks.length} blocks`, step: "content" as const },
  ];
  const ready = checks.every((x) => x.ok);

  async function save(extra: Record<string, unknown> = {}) {
    if (!f || !design) return false;
    const { error } = await supabase.from("mkt_campaigns").update({ ...f, audience: f.audience as never, design: design as never, updated_at: new Date().toISOString(), ...extra }).eq("id", id);
    if (error) { toast.error(error.message); return false; }
    qc.invalidateQueries({ queryKey: ["admin"] });
    return true;
  }
  async function sendTest() {
    if (!testTo.trim()) return void toast.error("Enter an email address for the test.");
    setBusy("test");
    try {
      if (!(await save())) return;
      const r = await test({ data: { id, to: testTo.trim(), base: apiOrigin() } });
      if (r.ok) toast.success(`Test sent to ${testTo}`); else toast.error(r.error);
    } catch { toast.error("The test email could not be sent. Your draft has been kept."); }
    finally { setBusy(null); }
  }
  async function sendNow() {
    if (!ready) return void toast.error("Finish the checklist before sending.");
    if (!(await appConfirm(`Send "${f!.subject}" to ${recipients.length} contacts now?`))) return;
    setBusy("send");
    if (!(await save())) return void setBusy(null);
    const r = await start({ data: { id, base: apiOrigin() } });
    if (!r.ok) { setBusy(null); return void toast.error(r.error); }
    let remaining = r.total; setProgress({ done: 0, total: r.total });
    while (remaining > 0) {
      const b = await batch({ data: { id } });
      if (!b.ok) { setBusy(null); setProgress(null); qc.invalidateQueries({ queryKey: ["admin"] }); return void toast.error(b.error); }
      remaining = b.remaining; setProgress({ done: r.total - remaining, total: r.total });
      if (b.sent === 0 && remaining > 0) break;
    }
    setBusy(null); setProgress(null);
    toast.success("Campaign sent!");
    qc.invalidateQueries({ queryKey: ["admin"] });
    onReport();
  }
  async function schedule() {
    if (!ready) return void toast.error("Finish the checklist before scheduling.");
    if (!schedAt) return void toast.error("Pick a date and time.");
    const when = new Date(schedAt);
    if (when.getTime() < Date.now() + 60_000) return void toast.error("Pick a time in the future.");
    if (await save({ status: "scheduled", scheduled_at: when.toISOString(), base_url: apiOrigin() })) toast.success(`Scheduled for ${format(when, "d MMM yyyy, h:mm a")}`);
  }
  async function unschedule() { if (await save({ status: "draft", scheduled_at: null })) toast.success("Schedule cancelled - back to draft."); }

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <Link to="/admin/marketing/campaigns" className="inline-flex items-center gap-1 text-sm text-muted-foreground/60 hover:text-primary"><ArrowLeft className="size-4" /> Campaigns</Link>
          <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="mt-2 block w-full bg-transparent font-display text-3xl text-foreground outline-none" />
          <span className={`mt-2 inline-block rounded-full border px-2.5 py-0.5 text-[0.65rem] capitalize ${STATUS_BADGE[c.status] ?? ""}`}>{c.status}{c.status === "scheduled" && c.scheduled_at ? ` · ${format(new Date(c.scheduled_at), "d MMM, h:mm a")}` : ""}</span>
          {c.status === "failed" && c.error && <p className="mt-2 text-sm text-destructive">{c.error}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={async () => { if (await save()) toast.success("Saved"); }} className="btn-outline-light"><Save className="size-4" /> Save draft</button>
          <button onClick={sendNow} disabled={!!busy} className="btn-gold disabled:opacity-60">{busy === "send" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Send now</button>
        </div>
      </div>

      {progress && <Panel className="mb-6 p-5"><p className="text-sm text-foreground">Sending… {progress.done} of {progress.total}</p><div className="mt-2 h-2 overflow-hidden rounded-full bg-primary/10"><div className="h-full bg-primary text-primary-foreground transition-all" style={{ width: `${pct(progress.done, progress.total)}%` }} /></div><p className="mt-2 text-xs text-muted-foreground/50">Keep this page open until it finishes.</p></Panel>}

      <div className={`grid gap-6 ${open === "content" ? "" : "xl:grid-cols-[1fr_340px]"}`}>
        <div className="space-y-4">
          <StepBox open={open} setOpen={setOpen} ok={!!checks.find((x) => x.step === "to")?.ok} k="to" icon={Users} title="To" summary={aud.all ? `All subscribed contacts · ${recipients.length}` : `${(aud.groups ?? []).length} group(s) · ${recipients.length} recipients`}>
            <label className="flex items-center gap-3 rounded-2xl border border-primary/20 bg-card p-4"><input type="radio" checked={!!aud.all} onChange={() => setAud({ ...aud, all: true })} className="accent-[#306F91]" /><span className="text-sm text-foreground">All subscribed contacts <span className="text-foreground/50">({ctx?.contacts.filter((x) => x.status === "subscribed").length ?? 0})</span></span></label>
            <label className="mt-2 flex items-center gap-3 rounded-2xl border border-primary/20 bg-card p-4"><input type="radio" checked={!aud.all} onChange={() => setAud({ ...aud, all: false })} className="accent-[#306F91]" /><span className="text-sm text-foreground">Choose groups</span></label>
            {!aud.all && (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {(ctx?.groups ?? []).length === 0 && <p className="text-sm text-muted-foreground/60">No groups yet. <Link to="/admin/marketing/audience" className="text-primary underline">Create one in Audience</Link>.</p>}
                {(ctx?.groups ?? []).map((g) => (
                  <label key={g.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm ${(aud.groups ?? []).includes(g.id) ? "border-primary bg-primary/10" : "border-primary/20"}`}>
                    <input type="checkbox" checked={(aud.groups ?? []).includes(g.id)} onChange={() => toggle("groups", g.id)} className="accent-[#306F91]" />
                    <span className="size-2.5 rounded-full" style={{ background: g.color }} /><span className="flex-1 text-foreground">{g.name}</span><span className="text-xs text-muted-foreground/50">{ctx ? groupContacts(g, ctx).length : 0}{g.kind === "smart" ? " · smart" : ""}</span>
                  </label>
                ))}
              </div>
            )}
            {(ctx?.groups ?? []).length > 0 && (
              <details className="mt-4"><summary className="cursor-pointer text-sm text-primary">Exclude groups</summary>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">{ctx!.groups.map((g) => <label key={g.id} className="flex items-center gap-2 text-sm text-muted-foreground/80"><input type="checkbox" checked={(aud.exclude ?? []).includes(g.id)} onChange={() => toggle("exclude", g.id)} className="accent-[#306F91]" />{g.name}</label>)}</div>
              </details>
            )}
            <p className="mt-4 text-xs text-muted-foreground/50">Unsubscribed contacts are always left out automatically.</p>
          </StepBox>

          <StepBox open={open} setOpen={setOpen} ok={!!checks.find((x) => x.step === "from")?.ok} k="from" icon={Mail} title="From" summary={`${f.from_name} ${provider?.from_email ? `<${provider.from_email}>` : ""}`}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label><span className={lbl}>Sender name</span><input className={input} value={f.from_name} onChange={(e) => setF({ ...f, from_name: e.target.value })} /></label>
              <label><span className={lbl}>Sender email</span><input className={`${input} bg-primary/5`} value={provider?.from_email ?? ""} readOnly placeholder="Set in Integrations" /></label>
              <label className="sm:col-span-2"><span className={lbl}>Reply-to email (optional)</span><input className={input} value={f.reply_to} onChange={(e) => setF({ ...f, reply_to: e.target.value })} placeholder="bookings@…" /></label>
            </div>
          </StepBox>

          <StepBox open={open} setOpen={setOpen} ok={!!checks.find((x) => x.step === "subject")?.ok} k="subject" icon={Type} title="Subject" summary={f.subject || "What's the subject line?"}>
            <label className="block"><span className={lbl}>Subject line</span><input className={input} value={f.subject} maxLength={150} onChange={(e) => setF({ ...f, subject: e.target.value })} /></label>
            <p className="mt-1 text-right text-xs text-muted-foreground/45">{f.subject.length}/150 · aim for under 60 characters</p>
            <label className="mt-3 block"><span className={lbl}>Preview text (shown next to the subject in the inbox)</span><input className={input} value={f.preheader} onChange={(e) => setF({ ...f, preheader: e.target.value })} /></label>
            <div className="mt-3 flex flex-wrap gap-2">{MERGE_TAGS.map((t) => <button key={t} onClick={() => setF({ ...f, subject: `${f.subject}${f.subject ? " " : ""}${t}` })} className="rounded-full border border-primary/25 px-3 py-1 text-xs text-muted-foreground/70 hover:border-primary">{t}</button>)}
              {["✨", "🚘", "🎉", "⭐", "✈️"].map((e) => <button key={e} onClick={() => setF({ ...f, subject: f.subject + e })} className="rounded-full border border-primary/25 px-2.5 py-1 text-sm">{e}</button>)}</div>
          </StepBox>

          <StepBox open={open} setOpen={setOpen} ok={!!checks.find((x) => x.step === "content")?.ok} k="content" icon={LayoutTemplate} title="Content" summary="Design your email">
            <div className="mb-4 flex flex-wrap gap-2"><button onClick={() => setPicker(true)} className="btn-outline-light"><LayoutTemplate className="size-4" /> Choose a template</button></div>
            <EmailDesigner design={design} setDesign={setDesign} sample={SAMPLE_CONTACT} subject={f.subject} />
          </StepBox>
        </div>

        <div className={`space-y-4 ${open === "content" ? "grid gap-4 md:grid-cols-3 md:space-y-0" : "xl:sticky xl:top-24 xl:h-fit"}`}>
          <Panel className="p-5">
            <p className="admin-label">Checklist</p>
            <ul className="mt-3 space-y-2">{checks.map((x) => <li key={x.step} className="flex items-start gap-2 text-sm"><span className={x.ok ? "text-success-600" : "text-destructive"}>{x.ok ? <CheckCircle2 className="size-4" /> : <AlertTriangle className="size-4" />}</span><button onClick={() => setOpen(x.step)} className="text-left text-muted-foreground/80 hover:text-primary">{x.label}</button></li>)}</ul>
          </Panel>
          <Panel className="p-5">
            <p className="admin-label">Send a test</p>
            <div className="mt-3 flex gap-2"><input className={input} value={testTo} onChange={(e) => setTestTo(e.target.value)} placeholder="you@example.com" /><button onClick={sendTest} disabled={busy === "test"} className="btn-outline-light shrink-0">{busy === "test" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}</button></div>
          </Panel>
          <Panel className="p-5">
            <p className="admin-label flex items-center gap-2"><CalendarClock className="size-4 text-primary" /> Schedule</p>
            <input type="datetime-local" className={`${input} mt-3`} value={schedAt} onChange={(e) => setSchedAt(e.target.value)} />
            <div className="mt-3 flex gap-2"><button onClick={schedule} className="btn-outline-light flex-1 justify-center">Schedule</button>{c.status === "scheduled" && <button onClick={unschedule} className="btn-outline-light">Cancel</button>}</div>
            <p className="mt-2 text-xs text-muted-foreground/50">Scheduled campaigns go out at the chosen time while the Email marketing section is open in the portal on any device.</p>
          </Panel>
          <button onClick={async () => { if ((await appConfirm("Delete this campaign?"))) { await supabase.from("mkt_campaigns").delete().eq("id", id); qc.invalidateQueries({ queryKey: ["admin"] }); navigate({ to: "/admin/marketing/campaigns" }); } }} className="text-sm text-destructive hover:underline">Delete campaign</button>
        </div>
      </div>

      {picker && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4" onClick={() => setPicker(false)}>
          <div className="admin-glass max-h-[85vh] w-full max-w-5xl overflow-y-auto rounded-3xl p-6 admin-scroll" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between"><p className="font-display text-2xl text-foreground">Choose a template</p><button onClick={() => setPicker(false)}><X className="size-5 text-muted-foreground/60" /></button></div>
            <p className="mb-3 text-xs text-muted-foreground/50">This replaces the current design.</p>
            {myTemplates.length > 0 && <><p className="admin-label mb-2">My templates</p><div className="mb-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-4">{myTemplates.map((t) => <Thumb key={t.id} name={t.name} design={t.design as EmailDesign} onPick={() => { setDesign(t.design as EmailDesign); if (!f.subject && t.subject) setF({ ...f, subject: t.subject }); setPicker(false); }} />)}</div></>}
            <p className="admin-label mb-2">Yarra templates</p>
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">{NEWSLETTERS.map((n) => <Thumb key={n.key} name={n.name} design={n.design()} onPick={() => { setDesign(n.design()); if (!f.subject) setF({ ...f, subject: n.subject }); setPicker(false); }} />)}</div>
          </div>
        </div>
      )}
    </div>
  );
}

type StepKey = "to" | "from" | "subject" | "content";
function StepBox({ k, icon: I, title, summary, children, open, setOpen, ok }: { k: StepKey; icon: typeof Users; title: string; summary: string; children: React.ReactNode; open: StepKey | null; setOpen: (k: StepKey | null) => void; ok: boolean }) {
  return (
    <Panel className="overflow-hidden">
      <button onClick={() => setOpen(open === k ? null : k)} className="flex w-full items-center gap-4 p-5 text-left">
        <span className={`grid size-10 place-items-center rounded-full ${ok ? "bg-primary text-primary-foreground text-foreground" : "bg-primary/10 text-primary"}`}>{ok ? <CheckCircle2 className="size-5" /> : <I className="size-5" />}</span>
        <div className="min-w-0 flex-1"><p className="font-display text-lg text-foreground">{title}</p><p className="truncate text-sm text-muted-foreground/60">{summary}</p></div>
        <span className="text-sm text-primary">{open === k ? "Close" : "Edit"}</span>
      </button>
      {open === k && <div className="border-t border-primary/10 p-5">{children}</div>}
    </Panel>
  );
}

function Report({ id, onEdit, refetch }: { id: string; onEdit?: (() => void) | undefined; refetch: () => void }) {
  const { data: c } = useQuery({ queryKey: ["admin", "mkt_campaign", id], queryFn: async () => (await supabase.from("mkt_campaigns").select("*").eq("id", id).maybeSingle()).data, refetchInterval: (q) => (q.state.data?.status === "sending" ? 4000 : false) });
  const { data: sends = [] } = useQuery({ queryKey: ["admin", "mkt_sends", id], queryFn: async () => (await supabase.from("mkt_sends").select("*").eq("campaign_id", id).order("email").limit(10000)).data ?? [], refetchInterval: 15000 });
  const { data: clicks = [] } = useQuery({ queryKey: ["admin", "mkt_clicks", id], queryFn: async () => (await supabase.from("mkt_clicks").select("url").eq("campaign_id", id).limit(20000)).data ?? [] });
  const [filter, setFilter] = useState<"all" | "opened" | "clicked" | "not_opened" | "failed" | "unsubscribed">("all");
  const [preview, setPreview] = useState(false);
  const batch = useServerFn(sendCampaignBatch);
  const [resuming, setResuming] = useState(false);
  if (!c) return null;
  const s = campaignStats(sends);
  const links = Object.entries(clicks.reduce<Record<string, number>>((a, x) => ({ ...a, [x.url]: (a[x.url] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const rows = sends.filter((x) => filter === "all" || (filter === "opened" && x.opened_at) || (filter === "clicked" && x.clicked_at) || (filter === "not_opened" && x.status === "sent" && !x.opened_at) || (filter === "failed" && x.status === "failed") || (filter === "unsubscribed" && x.unsubscribed_at));

  async function resume() {
    setResuming(true);
    for (let i = 0; i < 200; i++) { const r = await batch({ data: { id } }); if (!r.ok) { toast.error(r.error); break; } if (!r.remaining || !r.sent) break; }
    setResuming(false); refetch();
  }

  const Card = ({ icon: I, label, value, sub }: { icon: typeof Send; label: string; value: string | number; sub: string }) => (
    <Panel className="p-5"><div className="flex items-center justify-between"><p className="text-xs uppercase tracking-[0.16em] text-muted-foreground/55">{label}</p><I className="size-4 text-primary" /></div><p className="mt-2 font-display text-3xl text-foreground">{value}</p><p className="text-xs text-muted-foreground/50">{sub}</p></Panel>
  );

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <Link to="/admin/marketing/campaigns" className="inline-flex items-center gap-1 text-sm text-muted-foreground/60 hover:text-primary"><ArrowLeft className="size-4" /> Campaigns</Link>
          <h1 className="mt-2 font-display text-3xl text-foreground">{c.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground/60">“{c.subject}” · {c.sent_at ? `Sent ${format(new Date(c.sent_at), "d MMM yyyy, h:mm a")}` : "Sending now…"} · <span className={`rounded-full border px-2 py-0.5 text-[0.65rem] capitalize ${STATUS_BADGE[c.status] ?? ""}`}>{c.status}</span></p>
        </div>
        <div className="flex gap-2">
          {c.status === "sending" && <button onClick={resume} disabled={resuming} className="btn-gold">{resuming ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Continue sending</button>}
          <button onClick={() => setPreview(true)} className="btn-outline-light"><Eye className="size-4" /> View email</button>
          {onEdit && <button onClick={onEdit} className="btn-outline-light">Edit</button>}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Card icon={Send} label="Delivered" value={s.sent} sub={`${s.queued} waiting · ${s.failed} failed`} />
        <Card icon={MailOpen} label="Open rate" value={`${pct(s.opened, s.sent)}%`} sub={`${s.opened} unique · ${s.opens} total`} />
        <Card icon={MousePointerClick} label="Click rate" value={`${pct(s.clicked, s.sent)}%`} sub={`${s.clicked} unique · ${s.clicks} total`} />
        <Card icon={Ban} label="Bounced / failed" value={s.failed} sub={`${pct(s.failed, s.total)}%`} />
        <Card icon={UserX} label="Unsubscribed" value={s.unsubscribed} sub={`${pct(s.unsubscribed, s.sent)}%`} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel className="overflow-hidden">
          <div className="flex flex-wrap gap-1 border-b border-primary/10 p-4">{(["all", "opened", "clicked", "not_opened", "failed", "unsubscribed"] as const).map((k) => <button key={k} onClick={() => setFilter(k)} className={`rounded-full px-3 py-1.5 text-xs capitalize ${filter === k ? "bg-primary text-primary-foreground text-foreground" : "text-muted-foreground/60 hover:bg-primary/10"}`}>{k.replace("_", " ")}</button>)}</div>
          {rows.length === 0 ? <Empty text="No recipients match." /> : (
            <div className="max-h-[520px] overflow-y-auto admin-scroll"><table className="w-full text-sm"><thead className="sticky top-0 bg-card/90"><tr className="text-left text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground/50"><th className="px-4 py-2">Recipient</th><th className="px-3 py-2">Status</th><th className="px-3 py-2 text-right">Opens</th><th className="px-3 py-2 text-right">Clicks</th></tr></thead>
              <tbody>{rows.slice(0, 1000).map((r) => <tr key={r.id} className="border-t border-primary/10"><td className="px-4 py-2 text-foreground">{r.email}{r.error && <p className="text-xs text-destructive">{r.error.slice(0, 120)}</p>}</td><td className="px-3 py-2 text-xs capitalize text-muted-foreground/70">{r.unsubscribed_at ? "unsubscribed" : r.clicked_at ? "clicked" : r.opened_at ? "opened" : r.status}</td><td className="px-3 py-2 text-right text-muted-foreground/70">{r.open_count}</td><td className="px-3 py-2 text-right text-muted-foreground/70">{r.click_count}</td></tr>)}</tbody></table></div>
          )}
        </Panel>
        <Panel className="p-6">
          <p className="admin-label">Most-clicked links</p>
          {links.length === 0 ? <p className="mt-6 text-sm text-muted-foreground/50">No clicks yet.</p> : <ul className="mt-4 space-y-3">{links.map(([u, n]) => <li key={u}><div className="flex justify-between gap-3 text-sm"><span className="truncate text-muted-foreground/80">{u}</span><span className="text-primary">{n}</span></div><div className="mt-1 h-1.5 rounded-full bg-primary/10"><div className="h-full rounded-full bg-primary text-primary-foreground" style={{ width: `${pct(n, links[0]![1])}%` }} /></div></li>)}</ul>}
          <p className="mt-6 text-xs text-muted-foreground/45">Some email apps block tracking images, so real open rates are usually a little higher than shown.</p>
        </Panel>
      </div>
      {preview && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4" onClick={() => setPreview(false)}>
          <div className="h-[85vh] w-full max-w-3xl overflow-hidden rounded-3xl bg-card" onClick={(e) => e.stopPropagation()}><iframe title="Email" srcDoc={renderBlocks(campaignDesign(c), SAMPLE_CONTACT)} className="h-full w-full border-0" /></div>
        </div>
      )}
    </div>
  );
}
