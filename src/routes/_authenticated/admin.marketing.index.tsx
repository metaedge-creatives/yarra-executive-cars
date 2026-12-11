import { adminMeta } from "@/lib/admin-meta";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { format, eachDayOfInterval, eachMonthOfInterval, differenceInDays } from "date-fns";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, Legend, BarChart, Bar } from "recharts";
import { Users, UserCheck, UserX, Send, MailOpen, MousePointerClick, Plus } from "lucide-react";
import { PageTitle, Panel, Empty } from "@/components/admin/ui";
import { DateRangePicker, presetRange, inRange, type DateRange } from "@/components/admin/DateRangePicker";
import { useMktCampaigns, useMktContacts, useMktSends, campaignStats } from "@/lib/marketing-data";
import { pct, STATUS_BADGE } from "@/lib/marketing";

export const Route = createFileRoute("/_authenticated/admin/marketing/")({ head: () => adminMeta("Marketing overview"), component: Overview });

function Stat({ icon: I, label, value, sub }: { icon: typeof Users; label: string; value: string | number; sub?: string }) {
  return (
    <Panel className="p-5">
      <div className="flex items-center justify-between"><p className="text-xs uppercase tracking-[0.18em] text-muted-foreground/55">{label}</p><I className="size-4 text-primary" /></div>
      <p className="mt-3 font-display text-3xl text-foreground">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted-foreground/50">{sub}</p>}
    </Panel>
  );
}

function Overview() {
  const [range, setRange] = useState<DateRange>(() => presetRange("Last 30 days"));
  const contacts = useMktContacts().data ?? [];
  const campaigns = useMktCampaigns().data ?? [];
  const sends = useMktSends().data ?? [];

  const inR = sends.filter((s) => inRange(s.sent_at, range));
  const st = campaignStats(inR);
  const sentCamps = campaigns.filter((c) => c.status === "sent" && inRange(c.sent_at, range));
  const subscribed = contacts.filter((c) => c.status === "subscribed").length;

  const series = useMemo(() => {
    const monthly = differenceInDays(range.to, range.from) > 92;
    const keys = monthly ? eachMonthOfInterval({ start: range.from, end: range.to }) : eachDayOfInterval({ start: range.from, end: range.to });
    const k = (d: Date) => format(d, monthly ? "yyyy-MM" : "yyyy-MM-dd");
    const rows = new Map(keys.map((d) => [k(d), { label: format(d, monthly ? "MMM yy" : "d MMM"), sent: 0, opens: 0, clicks: 0, contacts: 0 }]));
    for (const s of sends) {
      if (s.sent_at && rows.has(k(new Date(s.sent_at)))) rows.get(k(new Date(s.sent_at)))!.sent++;
      if (s.opened_at && rows.has(k(new Date(s.opened_at)))) rows.get(k(new Date(s.opened_at)))!.opens++;
      if (s.clicked_at && rows.has(k(new Date(s.clicked_at)))) rows.get(k(new Date(s.clicked_at)))!.clicks++;
    }
    for (const c of contacts) if (rows.has(k(new Date(c.created_at)))) rows.get(k(new Date(c.created_at)))!.contacts++;
    return [...rows.values()];
  }, [range, sends, contacts]);

  const perCampaign = campaigns.filter((c) => c.status === "sent").map((c) => ({ c, s: campaignStats(sends.filter((x) => x.campaign_id === c.id)) }));
  const best = [...perCampaign].sort((a, b) => pct(b.s.opened, b.s.sent) - pct(a.s.opened, a.s.sent)).slice(0, 5);

  return (
    <div>
      <PageTitle eyebrow="Email marketing" title="Overview" action={<div className="flex flex-wrap gap-3"><DateRangePicker value={range} onChange={setRange} /><Link to="/admin/marketing/campaigns" className="btn-gold"><Plus className="size-4" /> Campaigns</Link></div>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <Stat icon={Users} label="Contacts" value={contacts.length} />
        <Stat icon={UserCheck} label="Subscribed" value={subscribed} sub={`${pct(subscribed, contacts.length)}% of contacts`} />
        <Stat icon={UserX} label="Unsubscribed" value={contacts.length - subscribed} />
        <Stat icon={Send} label="Campaigns sent" value={sentCamps.length} sub={`${st.sent} emails`} />
        <Stat icon={MailOpen} label="Open rate" value={`${pct(st.opened, st.sent)}%`} sub={`${st.opened} unique opens`} />
        <Stat icon={MousePointerClick} label="Click rate" value={`${pct(st.clicked, st.sent)}%`} sub={`${st.clicked} unique clicks`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Panel className="p-6">
          <p className="admin-label">Emails sent, opens and clicks</p>
          {st.sent || series.some((r) => r.opens) ? (
            <div className="mt-4 h-72"><ResponsiveContainer><AreaChart data={series}><CartesianGrid vertical={false} strokeDasharray="3 5" stroke="#D6E4EC" /><XAxis dataKey="label" axisLine={false} tickLine={false} fontSize={11} /><YAxis axisLine={false} tickLine={false} allowDecimals={false} fontSize={11} /><Tooltip /><Legend />
              <Area dataKey="sent" name="Sent" stroke="#24597A" fill="#24597A" fillOpacity={0.15} strokeWidth={2} isAnimationActive={false} />
              <Area dataKey="opens" name="Opens" stroke="#2e7d32" fill="transparent" strokeWidth={2} isAnimationActive={false} />
              <Area dataKey="clicks" name="Clicks" stroke="#1565c0" fill="transparent" strokeWidth={2} isAnimationActive={false} />
            </AreaChart></ResponsiveContainer></div>
          ) : <Empty text="No emails sent in this period yet." />}
        </Panel>
        <Panel className="p-6">
          <p className="admin-label">New contacts</p>
          <div className="mt-4 h-72"><ResponsiveContainer><BarChart data={series}><CartesianGrid vertical={false} strokeDasharray="3 5" stroke="#D6E4EC" /><XAxis dataKey="label" axisLine={false} tickLine={false} fontSize={11} /><YAxis axisLine={false} tickLine={false} allowDecimals={false} fontSize={11} /><Tooltip /><Bar dataKey="contacts" name="New contacts" fill="#306F91" radius={[6, 6, 0, 0]} isAnimationActive={false} /></BarChart></ResponsiveContainer></div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel className="overflow-hidden">
          <p className="admin-label px-6 pt-6">Recent campaigns</p>
          {campaigns.length === 0 ? <Empty text="No campaigns yet." /> : campaigns.slice(0, 6).map((c) => {
            const s = campaignStats(sends.filter((x) => x.campaign_id === c.id));
            return (
              <Link key={c.id} to="/admin/marketing/campaigns/$id" params={{ id: c.id }} className="flex items-center gap-4 border-t border-primary/10 px-6 py-3 transition-colors hover:bg-primary/5">
                <div className="min-w-0 flex-1"><p className="truncate text-sm text-foreground">{c.name}</p><p className="text-xs text-muted-foreground/50">{c.sent_at ? format(new Date(c.sent_at), "d MMM yyyy") : c.scheduled_at ? `Scheduled ${format(new Date(c.scheduled_at), "d MMM, h:mm a")}` : "Not sent"}</p></div>
                <span className={`rounded-full border px-2.5 py-0.5 text-[0.65rem] capitalize ${STATUS_BADGE[c.status] ?? ""}`}>{c.status}</span>
                <span className="w-20 text-right text-xs text-muted-foreground/60">{s.sent ? `${pct(s.opened, s.sent)}% open` : "-"}</span>
              </Link>
            );
          })}
        </Panel>
        <Panel className="overflow-hidden">
          <p className="admin-label px-6 pt-6">Best performing</p>
          {best.length === 0 ? <Empty text="Send a campaign to see results here." /> : best.map(({ c, s }) => (
            <Link key={c.id} to="/admin/marketing/campaigns/$id" params={{ id: c.id }} className="block border-t border-primary/10 px-6 py-3 hover:bg-primary/5">
              <div className="flex justify-between text-sm"><span className="truncate text-foreground">{c.name}</span><span className="text-primary">{pct(s.opened, s.sent)}% opens · {pct(s.clicked, s.sent)}% clicks</span></div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-primary/10"><div className="h-full bg-primary text-primary-foreground" style={{ width: `${pct(s.opened, s.sent)}%` }} /></div>
            </Link>
          ))}
        </Panel>
      </div>
    </div>
  );
}
