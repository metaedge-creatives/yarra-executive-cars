import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { CalendarCheck, Mail, PenSquare, ArrowUpRight, DollarSign, Calculator, CreditCard, Sparkles, TrendingUp, TrendingDown, Receipt } from "lucide-react";
import { addDays, addMonths, differenceInCalendarDays, format, startOfMonth } from "date-fns";
import { DateRangePicker, presetRange, previousRange, inRange, type DateRange } from "@/components/admin/DateRangePicker";
import { Area, AreaChart, CartesianGrid, ComposedChart, Line, Pie, PieChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { Panel, Empty, STATUS_STYLES, fmtDate } from "@/components/admin/ui";
import { useLeads, useInvoices, useBookings, money } from "@/lib/admin-data";


const STATUS_ORDER = ["new", "confirmed", "completed", "cancelled"] as const;
const STATUS_BAR: Record<string, string> = { new: "var(--primary)", confirmed: "var(--admin-chart-secondary)", completed: "var(--success)", cancelled: "var(--destructive)" };

function pct(cur: number, prev: number) {
  if (!prev) return cur ? 100 : 0;
  return Math.round(((cur - prev) / prev) * 100);
}

function Delta({ cur, prev }: { cur: number; prev: number }) {
  const d = pct(cur, prev);
  const up = d >= 0;
  return (
    <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[0.7rem] font-medium ${up ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}>
      {up ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}{Math.abs(d)}%
    </span>
  );
}

function bucketize<T extends { created_at: string }>(rows: T[], r: DateRange, val: (x: T) => number) {
  const days = differenceInCalendarDays(r.to, r.from) + 1;
  const mode: "hour" | "day" | "month" = days <= 1 ? "hour" : days <= 92 ? "day" : "month";
  const keys: { key: string; label: string }[] = [];
  if (mode === "hour") for (let h = 0; h < 24; h++) keys.push({ key: String(h), label: `${h}:00` });
  else if (mode === "day") for (let i = 0; i < days; i++) { const d = addDays(r.from, i); keys.push({ key: format(d, "yyyy-MM-dd"), label: format(d, "d MMM") }); }
  else { let d = startOfMonth(r.from); while (d <= r.to) { keys.push({ key: format(d, "yyyy-MM"), label: format(d, "MMM yy") }); d = addMonths(d, 1); } }
  const keyOf = (iso: string) => { const d = new Date(iso); return mode === "hour" ? String(d.getHours()) : format(d, mode === "day" ? "yyyy-MM-dd" : "yyyy-MM"); };
  const m = new Map(keys.map((k) => [k.key, { count: 0, value: 0 }]));
  rows.forEach((x) => { const b = m.get(keyOf(x.created_at)); if (b) { b.count++; b.value += val(x); } });
  return keys.map((k, i) => ({ i, label: k.label, ...m.get(k.key)! }));
}

function Spark({ data, k }: { data: { i: number; count: number; value: number }[]; k: "count" | "value" }) {
  return (
    <div className="h-10 w-24">
      <ResponsiveContainer><AreaChart data={data} margin={{ top: 2, bottom: 2, left: 0, right: 0 }}>
        <defs><linearGradient id={`sp-${k}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity={0.4} /><stop offset="100%" stopColor="var(--primary)" stopOpacity={0} /></linearGradient></defs>
        <Area type="monotone" dataKey={k} stroke="var(--primary)" strokeWidth={1.8} fill={`url(#sp-${k})`} isAnimationActive={false} />
      </AreaChart></ResponsiveContainer>
    </div>
  );
}

const tooltipStyle = { background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, boxShadow: "var(--admin-panel-shadow)", fontSize: 13, color: "var(--foreground)" };

export function Dashboard() {
  const [range, setRange] = useState<DateRange>(() => presetRange("Last 30 days"));
  const [metric, setMetric] = useState<"value" | "count">("value");
  const { data } = useQuery({
    queryKey: ["admin", "dashboard-overview"],
    queryFn: async () => {
      const [b, m, p] = await Promise.all([
        supabase.from("bookings").select("id,created_at,name,pickup,dropoff,fare,status").order("created_at", { ascending: false }),
        supabase.from("contact_messages").select("id,created_at,name,source,is_read,message").order("created_at", { ascending: false }),
        supabase.from("blog_posts").select("id", { count: "exact", head: true }),
      ]);
      return { bookings: b.data ?? [], messages: m.data ?? [], posts: p.count ?? 0 };
    },
  });
  const allBookings = data?.bookings ?? [];
  const allMessages = data?.messages ?? [];
  const prevRange = previousRange(range);
  const bookings = allBookings.filter((b) => inRange(b.created_at, range));
  const prevBookings = allBookings.filter((b) => inRange(b.created_at, prevRange));
  const messages = allMessages.filter((m) => inRange(m.created_at, range));
  const prevMessages = allMessages.filter((m) => inRange(m.created_at, prevRange));
  const fareOf = (b: { fare: number | null; status: string }) => (b.status !== "cancelled" ? Number(b.fare ?? 0) : 0);
  const revenue = bookings.reduce((s, b) => s + fareOf(b), 0);
  const prevRevenue = prevBookings.reduce((s, b) => s + fareOf(b), 0);
  const unread = allMessages.filter((m) => !m.is_read).length;
  const newBookings = allBookings.filter((b) => b.status === "new").length;
  const aov = bookings.length ? revenue / bookings.length : 0;
  const prevAov = prevBookings.length ? prevRevenue / prevBookings.length : 0;

  const series = bucketize(bookings, range, fareOf);
  const prevSeries = bucketize(prevBookings, prevRange, fareOf);
  const chart = series.map((s, i) => ({ ...s, prevCount: prevSeries[i]?.count ?? 0, prevValue: prevSeries[i]?.value ?? 0 }));
  const msgSeries = bucketize(messages, range, () => 0);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const today = new Date().toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const stats = [
    { label: "Booking value", value: money(revenue), cur: revenue, prev: prevRevenue, icon: DollarSign, spark: series, k: "value" as const },
    { label: "Bookings", value: String(bookings.length), cur: bookings.length, prev: prevBookings.length, icon: CalendarCheck, spark: series, k: "count" as const },
    { label: "Average booking", value: money(aov), cur: aov, prev: prevAov, icon: Receipt, spark: series, k: "value" as const },
    { label: "Enquiries", value: String(messages.length), cur: messages.length, prev: prevMessages.length, icon: Mail, spark: msgSeries, k: "count" as const },
  ];

  const quick = [
    { label: "Website blogs", icon: PenSquare, to: "/admin/website/blogs" as const },
    { label: "Adjust fares", icon: Calculator, to: "/admin/fares" as const },
    { label: "Payment settings", icon: CreditCard, to: "/admin/payments" as const },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-[2rem] admin-banner p-8 sm:p-10">
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-display text-[0.65rem] uppercase tracking-[0.28em] text-primary-foreground/80">{today}</p>
            <h1 className="mt-3 font-display text-3xl font-semibold text-primary-foreground sm:text-4xl">{greeting}</h1>
            <p className="mt-2 max-w-lg text-sm text-primary-foreground/85">
              {newBookings || unread
                ? `You have ${newBookings} new booking${newBookings === 1 ? "" : "s"} and ${unread} unread message${unread === 1 ? "" : "s"} waiting.`
                : "Everything is up to date. New bookings and messages will appear here."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {quick.map((q) => (
              <Link key={q.label} to={q.to} params={("params" in q ? q.params : {}) as never}
                className="inline-flex items-center gap-2 rounded-full admin-banner-chip px-4 py-2.5 text-xs font-medium text-primary-foreground transition-all duration-500 hover:-translate-y-0.5">
                <q.icon className="size-4" /> {q.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Date range bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-lg text-foreground">Performance</p>
          <p className="text-xs text-muted-foreground">Compared with the previous {differenceInCalendarDays(range.to, range.from) + 1} day{differenceInCalendarDays(range.to, range.from) ? "s" : ""} ({format(prevRange.from, "d MMM")} to {format(prevRange.to, "d MMM yyyy")})</p>
        </div>
        <DateRangePicker value={range} onChange={setRange} />
      </div>

      {/* Stats */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="admin-glass group relative overflow-hidden rounded-3xl p-6 transition-all duration-700 hover:-translate-y-1 hover:border-primary/60">
            <div className="flex items-start justify-between">
              <span className="grid size-11 place-items-center rounded-2xl admin-accent text-primary-foreground admin-accent-shadow"><s.icon className="size-5" /></span>
              <Delta cur={s.cur} prev={s.prev} />
            </div>
            <p className="mt-4 text-sm text-muted-foreground">{s.label}</p>
            <div className="mt-1 flex items-end justify-between gap-2">
              <p className="font-display text-3xl font-semibold text-foreground">{s.value}</p>
              <Spark data={s.spark} k={s.k} />
            </div>
          </div>
        ))}
      </div>

      <CrmStrip />

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-lg text-foreground">{metric === "value" ? "Booking value over time" : "Bookings over time"}</p>
              <p className="text-xs text-muted-foreground">{range.label === "Custom" ? `${format(range.from, "d MMM")} to ${format(range.to, "d MMM yyyy")}` : range.label} vs previous period</p>
            </div>
            <div className="inline-flex rounded-full border border-primary/20 bg-primary/[0.06] p-1">
              {([["value", "Value"], ["count", "Bookings"]] as const).map(([k, l]) => (
                <button key={k} onClick={() => setMetric(k)} className={`rounded-full px-3 py-1 text-xs transition-all duration-500 ${metric === k ? "admin-accent text-primary-foreground admin-accent-shadow" : "text-muted-foreground"}`}>{l}</button>
              ))}
            </div>
          </div>
          <div className="mt-4 flex gap-5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded bg-primary" /> Current</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-0 w-4 border-t-2 border-dashed border-muted-foreground/40" /> Previous</span>
          </div>
          <div className="mt-2 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chart} margin={{ left: -10, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 6" stroke="var(--border)" />
                <XAxis dataKey="label" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} minTickGap={18} />
                <YAxis allowDecimals={false} stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => (metric === "value" ? `$${v}` : String(v))} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "var(--primary)", strokeDasharray: "4 4" }}
                  formatter={(v, n) => [metric === "value" ? money(Number(v)) : String(v), n === "prev" ? "Previous" : "Current"]} />
                <Area type="monotone" dataKey={metric} name="cur" stroke="var(--primary)" strokeWidth={2.5} fill="url(#g)" activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--card)" }} animationDuration={900} />
                <Line type="monotone" dataKey={metric === "value" ? "prevValue" : "prevCount"} name="prev" stroke="var(--admin-chart-secondary)" strokeWidth={1.8} strokeDasharray="5 5" dot={false} animationDuration={900} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="p-6">
          <p className="font-display text-lg text-foreground">Booking status</p>
          <p className="text-xs text-muted-foreground">For the selected dates</p>
          {bookings.length === 0 ? <Empty text="No bookings in this period." /> : (
            <div className="relative mt-2 h-44">
              <ResponsiveContainer><PieChart>
                <Pie data={STATUS_ORDER.map((st) => ({ name: st, value: bookings.filter((b) => b.status === st).length }))} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={3} stroke="none">
                  {STATUS_ORDER.map((st) => <Cell key={st} fill={STATUS_BAR[st]} />)}
                </Pie><Tooltip contentStyle={tooltipStyle} />
              </PieChart></ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 grid place-items-center text-center"><div><p className="font-display text-2xl text-foreground">{bookings.length}</p><p className="text-[0.6rem] uppercase tracking-widest text-muted-foreground">bookings</p></div></div>
            </div>
          )}
          <div className="mt-4 space-y-4">
            {STATUS_ORDER.map((st) => {
              const n = bookings.filter((b) => b.status === st).length;
              const p = bookings.length ? (n / bookings.length) * 100 : 0;
              return (
                <div key={st}>
                  <div className="flex justify-between text-sm"><span className="inline-flex items-center gap-2 capitalize text-foreground/80"><span className="size-2 rounded-full" style={{ background: STATUS_BAR[st] }} />{st}</span><span className="font-display text-foreground">{n} <span className="text-xs text-muted-foreground">· {Math.round(p)}%</span></span></div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-primary/10">
                    <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${p}%`, background: STATUS_BAR[st] }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex items-center gap-3 rounded-2xl bg-primary/10 p-4 text-xs text-foreground/80">
            <Sparkles className="size-4 shrink-0 text-primary" /> {data?.posts ?? 0} blog posts on your website
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel className="overflow-hidden">
          <div className="flex items-center justify-between p-6 pb-3">
            <p className="font-display text-lg text-foreground">Recent bookings</p>
            <Link to="/admin/bookings" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">All bookings <ArrowUpRight className="size-3" /></Link>
          </div>
          {bookings.length === 0 ? <Empty text="No bookings yet, they will appear here as soon as a customer books." /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-[0.65rem] uppercase tracking-widest text-muted-foreground"><th className="px-6 py-2 font-medium">Customer</th><th className="px-6 py-2 font-medium">Route</th><th className="px-6 py-2 font-medium">Fare</th><th className="px-6 py-2 font-medium">Status</th><th className="px-6 py-2 font-medium">Date</th></tr></thead>
                <tbody>
                  {bookings.slice(0, 6).map((b) => (
                    <tr key={b.id} className="border-t border-primary/10 transition-colors duration-500 hover:bg-primary/5">
                      <td className="px-6 py-3 font-medium text-foreground">{b.name}</td>
                      <td className="max-w-xs truncate px-6 py-3 text-muted-foreground">{b.pickup} → {b.dropoff}</td>
                      <td className="px-6 py-3 text-primary">{b.fare ? <>${Number(b.fare).toFixed(2)} <span className="text-[0.65rem] text-muted-foreground">excl. GST</span></> : "None"}</td>
                      <td className="px-6 py-3"><span className={`rounded-full border px-2.5 py-1 text-[0.65rem] uppercase tracking-widest ${STATUS_STYLES[b.status] ?? ""}`}>{b.status}</span></td>
                      <td className="px-6 py-3 text-xs text-muted-foreground">{fmtDate(b.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel className="p-6">
          <div className="flex items-center justify-between">
            <p className="font-display text-lg text-foreground">Latest messages</p>
            <Link to="/admin/messages" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          {messages.length === 0 ? <Empty text="No messages yet." /> : (
            <ul className="mt-4 space-y-2">
              {messages.slice(0, 5).map((m) => (
                <li key={m.id} className="flex gap-3 rounded-2xl p-3 transition-colors duration-500 hover:bg-primary/5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full admin-accent font-display text-sm text-primary-foreground">{m.name.charAt(0).toUpperCase()}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-sm font-medium text-foreground">{m.name}{!m.is_read && <span className="ml-2 inline-block size-2 rounded-full bg-primary" />}</p>
                      <span className="shrink-0 text-[0.6rem] uppercase tracking-widest text-muted-foreground">{m.source}</span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{m.message}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

function CrmStrip() {
  const leads = useLeads().data ?? [];
  const invoices = useInvoices().data ?? [];
  const bookings = useBookings().data ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const todays = bookings.filter((b) => b.pickup_date === today && b.status !== "cancelled");
  const open = leads.filter((l) => !["won", "lost"].includes(l.status));
  const outstanding = invoices.filter((i) => i.kind === "invoice" && ["sent", "overdue"].includes(i.status)).reduce((s, i) => s + Number(i.total), 0);
  const cards = [
    { to: "/admin/leads" as const, label: "Open leads", value: String(open.length), sub: `${money(open.reduce((s, l) => s + Number(l.estimated_value), 0))} in pipeline` },
    { to: "/admin/invoices" as const, label: "Outstanding invoices", value: money(outstanding), sub: "Sent & overdue" },
    { to: "/admin/bookings" as const, label: "Pickups today", value: String(todays.length), sub: todays[0] ? `Next: ${todays[0].pickup_time ?? ""} ${todays[0].name}` : "Nothing scheduled" },
  ];
  return (
    <div className="grid gap-5 sm:grid-cols-3">
      {cards.map((c) => (
        <Link key={c.label} to={c.to} className="admin-glass rounded-3xl p-5 transition-all duration-700 hover:-translate-y-1 hover:border-primary/60">
          <p className="admin-label">{c.label}</p>
          <p className="mt-2 font-display text-3xl text-foreground">{c.value}</p>
          <p className="mt-1 truncate text-xs text-muted-foreground">{c.sub}</p>
        </Link>
      ))}
    </div>
  );
}
