import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { CalendarCheck, Mail, PenSquare, ArrowUpRight, DollarSign, Calculator, CreditCard, Sparkles, TrendingUp, TrendingDown, Receipt, FileText, UserPlus, MessagesSquare } from "lucide-react";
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
      const [b, m, p, c] = await Promise.all([
        supabase.from("bookings").select("id,created_at,name,pickup,dropoff,fare,status").order("created_at", { ascending: false }),
        supabase.from("contact_messages").select("id,created_at,name,source,is_read,message").order("created_at", { ascending: false }),
        supabase.from("blog_posts").select("id", { count: "exact", head: true }),
        supabase.from("chat_sessions").select("id", { count: "exact", head: true }).eq("admin_unread", true).neq("status", "closed"),
      ]);
      return { bookings: b.data ?? [], messages: m.data ?? [], posts: p.count ?? 0, chats: c.count ?? 0 };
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

  const chatsWaiting = data?.chats ?? 0;
  const activity = [
    ...allBookings.slice(0, 6).map((b) => ({ id: "b" + b.id, at: b.created_at, kind: "booking" as const, title: `${b.name} requested a booking`, sub: `${b.pickup ?? "Pickup"} → ${b.dropoff ?? "Destination"}`, to: "/admin/bookings" as const })),
    ...allMessages.slice(0, 6).map((m) => ({ id: "m" + m.id, at: m.created_at, kind: "message" as const, title: `${m.name} sent an enquiry`, sub: m.message, to: "/admin/messages" as const })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 7);
  const statusCounts = STATUS_ORDER.map((st) => ({ st, n: bookings.filter((b) => b.status === st).length }));

  return (
    <div className="admin-dash space-y-6">
      {/* Command deck */}
      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <section className="admin-deck relative overflow-hidden rounded-[2rem] p-8 sm:p-10">
          <svg aria-hidden className="admin-deck-waves" viewBox="0 0 1200 220" preserveAspectRatio="none">
            <path d="M0 140 C 200 90 400 190 600 140 S 1000 90 1200 140 V220 H0Z" />
            <path d="M0 165 C 250 120 450 210 700 165 S 1050 125 1200 165 V220 H0Z" />
            <path d="M0 190 C 300 160 500 225 800 190 S 1100 165 1200 190 V220 H0Z" />
          </svg>
          <div className="relative">
            <p className="admin-deck-kicker"><span className="admin-live-dot" /> Live · {today}</p>
            <h1 className="mt-4 font-display text-4xl font-semibold text-primary-foreground sm:text-5xl">{greeting}</h1>
            <p className="mt-3 max-w-xl text-base text-primary-foreground/85">
              {newBookings || unread || chatsWaiting ? "Here is what needs your attention right now." : "Everything is up to date. New bookings, messages and chats appear here instantly."}
            </p>
            <div className="mt-8 grid grid-cols-3 gap-3 sm:max-w-xl">
              {([["New bookings", newBookings, "/admin/bookings"], ["Unread enquiries", unread, "/admin/messages"], ["Chats waiting", chatsWaiting, "/admin/chats"]] as const).map(([l, n, to]) => (
                <Link key={l} to={to} className="admin-deck-tile">
                  <CountUp value={n} className="block font-display text-3xl font-semibold" />
                  <span className="mt-1 block text-sm opacity-85">{l}</span>
                  <ArrowUpRight className="admin-deck-arrow size-4" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="admin-glass flex flex-col rounded-[2rem] p-6">
          <div className="flex items-center justify-between">
            <div><p className="font-display text-lg text-foreground">Quick actions</p><p className="text-sm text-muted-foreground">Jump straight into work</p></div>
            <Sparkles className="size-5 text-primary" />
          </div>
          <div className="mt-5 grid flex-1 grid-cols-2 gap-3">
            {([
              ["New invoice", FileText, "/admin/invoices"], ["Record payment", Receipt, "/admin/receipts"],
              ["Add lead", UserPlus, "/admin/leads"], ["Live chat", MessagesSquare, "/admin/chats"],
              ["Adjust fares", Calculator, "/admin/fares"], ["Website blogs", PenSquare, "/admin/website/blogs"],
            ] as const).map(([l, Icon, to], i) => (
              <Link key={l} to={to} className="admin-action" style={{ animationDelay: `${i * 50}ms` }}>
                <span className="admin-action-ico"><Icon className="size-5" /></span>
                <span className="text-[15px] font-semibold text-foreground">{l}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Date range bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-xl text-foreground">Performance</p>
          <p className="text-sm text-muted-foreground">Compared with the previous {differenceInCalendarDays(range.to, range.from) + 1} day{differenceInCalendarDays(range.to, range.from) ? "s" : ""} ({format(prevRange.from, "d MMM")} to {format(prevRange.to, "d MMM yyyy")})</p>
        </div>
        <DateRangePicker value={range} onChange={setRange} />
      </div>

      {/* Stats */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s, i) => (
          <Spotlight key={s.label} className="admin-kpi" style={{ animationDelay: `${i * 70}ms` }}>
            <div className="flex items-start justify-between">
              <span className="admin-kpi-ico"><s.icon className="size-5" /></span>
              <Delta cur={s.cur} prev={s.prev} />
            </div>
            <p className="mt-5 text-sm font-medium text-muted-foreground">{s.label}</p>
            <div className="mt-1 flex items-end justify-between gap-2">
              <CountUp value={s.cur} format={s.k === "value" ? money : (n) => String(Math.round(n))} className="font-display text-3xl font-semibold text-foreground" />
              <Spark data={s.spark} k={s.k} />
            </div>
          </Spotlight>
        ))}
      </div>

      <CrmStrip />

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-lg text-foreground">{metric === "value" ? "Booking value over time" : "Bookings over time"}</p>
              <p className="text-sm text-muted-foreground">{range.label === "Custom" ? `${format(range.from, "d MMM")} to ${format(range.to, "d MMM yyyy")}` : range.label} vs previous period</p>
            </div>
            <div className="relative inline-flex rounded-full border border-primary/20 bg-primary/[0.06] p-1">
              <span aria-hidden className="admin-seg-pill" style={{ transform: metric === "value" ? "translateX(0)" : "translateX(100%)" }} />
              {([["value", "Value"], ["count", "Bookings"]] as const).map(([k, l]) => (
                <button key={k} onClick={() => setMetric(k)} className={`relative z-10 w-24 rounded-full py-1.5 text-sm font-medium transition-colors duration-300 ${metric === k ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{l}</button>
              ))}
            </div>
          </div>
          <div className="mt-4 flex gap-5 text-sm text-muted-foreground">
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
                <XAxis dataKey="label" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} minTickGap={18} />
                <YAxis allowDecimals={false} stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => (metric === "value" ? `$${v}` : String(v))} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "var(--primary)", strokeDasharray: "4 4" }}
                  formatter={(v, n) => [metric === "value" ? money(Number(v)) : String(v), n === "prev" ? "Previous" : "Current"]} />
                <Area type="monotone" dataKey={metric} name="cur" stroke="var(--primary)" strokeWidth={2.5} fill="url(#g)" activeDot={{ r: 6, strokeWidth: 3, stroke: "var(--card)" }} animationDuration={1100} />
                <Line type="monotone" dataKey={metric === "value" ? "prevValue" : "prevCount"} name="prev" stroke="var(--admin-chart-secondary)" strokeWidth={1.8} strokeDasharray="5 5" dot={false} animationDuration={1100} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="p-6">
          <p className="font-display text-lg text-foreground">Booking status</p>
          <p className="text-sm text-muted-foreground">For the selected dates</p>
          <div className="relative mx-auto mt-4 grid size-52 place-items-center">
            <svg viewBox="0 0 200 200" className="absolute inset-0 -rotate-90">
              {statusCounts.map(({ st, n }, i) => {
                const r = 88 - i * 18, c = 2 * Math.PI * r, p = bookings.length ? n / bookings.length : 0;
                return <g key={st}><circle cx="100" cy="100" r={r} fill="none" stroke="var(--border)" strokeWidth="10" opacity=".6" /><circle cx="100" cy="100" r={r} fill="none" stroke={STATUS_BAR[st]} strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} className="admin-ring" style={{ animationDelay: `${i * 120}ms` }} /></g>;
              })}
            </svg>
            <div className="text-center"><CountUp value={bookings.length} className="block font-display text-3xl text-foreground" /><p className="text-xs uppercase tracking-widest text-muted-foreground">bookings</p></div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-2">
            {statusCounts.map(({ st, n }) => (
              <div key={st} className="admin-status-chip">
                <span className="size-2.5 rounded-full" style={{ background: STATUS_BAR[st] }} />
                <span className="flex-1 capitalize text-foreground/80">{st}</span>
                <span className="font-display font-semibold text-foreground">{n}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-primary/10 p-4 text-sm text-foreground/80">
            <Sparkles className="size-4 shrink-0 text-primary" /> {data?.posts ?? 0} blog posts on your website
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel className="overflow-hidden">
          <div className="flex items-center justify-between p-6 pb-3">
            <p className="font-display text-lg text-foreground">Recent bookings</p>
            <Link to="/admin/bookings" className="admin-link-arrow">All bookings <ArrowUpRight className="size-4" /></Link>
          </div>
          {bookings.length === 0 ? <Empty text="No bookings yet, they will appear here as soon as a customer books." /> : (
            <div className="space-y-2 px-4 pb-4">
              {bookings.slice(0, 6).map((b) => (
                <Link key={b.id} to="/admin/bookings" className="admin-row">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full admin-accent font-display text-primary-foreground">{b.name.charAt(0).toUpperCase()}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-foreground">{b.name}</span><span className="block truncate text-sm text-muted-foreground">{b.pickup} → {b.dropoff}</span></span>
                  <span className="hidden text-sm text-primary sm:block">{b.fare ? money(Number(b.fare)) : "Fare not set"}</span>
                  <span className={`rounded-full border px-2.5 py-1 text-xs uppercase tracking-wider ${STATUS_STYLES[b.status] ?? ""}`}>{b.status}</span>
                  <span className="hidden text-sm text-muted-foreground md:block">{fmtDate(b.created_at)}</span>
                </Link>
              ))}
            </div>
          )}
        </Panel>

        <Panel className="p-6">
          <div className="flex items-center justify-between">
            <p className="font-display text-lg text-foreground">Activity</p>
            <Link to="/admin/notifications" className="admin-link-arrow">View all <ArrowUpRight className="size-4" /></Link>
          </div>
          {activity.length === 0 ? <Empty text="No activity yet." /> : (
            <ol className="admin-timeline mt-5">
              {activity.map((a) => (
                <li key={a.id}>
                  <Link to={a.to} className="admin-timeline-item">
                    <span className="admin-timeline-dot">{a.kind === "booking" ? <CalendarCheck className="size-3.5" /> : <Mail className="size-3.5" />}</span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-semibold text-foreground">{a.title}</span><span className="block truncate text-sm text-muted-foreground">{a.sub}</span><span className="mt-0.5 block text-xs text-muted-foreground">{fmtDate(a.at)}</span></span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>
    </div>
  );
}

function CountUp({ value, format: fmt = (n: number) => String(Math.round(n)), className = "" }: { value: number; format?: (n: number) => string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = fmt(value); return; }
    let raf = 0; const t0 = performance.now(); const dur = 900;
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(value * e); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <span ref={ref} className={className}>{fmt(value)}</span>;
}

function Spotlight({ children, className = "", style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} style={style} className={className}
      onPointerMove={(e) => { const el = ref.current; if (!el) return; const r = el.getBoundingClientRect(); el.style.setProperty("--mx", `${e.clientX - r.left}px`); el.style.setProperty("--my", `${e.clientY - r.top}px`); }}>
      {children}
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
        <Link key={c.label} to={c.to} className="admin-crm-card">
          <p className="admin-label">{c.label}</p>
          <p className="mt-2 font-display text-3xl text-foreground">{c.value}</p>
          <p className="mt-1 truncate text-sm text-muted-foreground">{c.sub}</p><ArrowUpRight className="admin-deck-arrow size-4 text-primary" />
        </Link>
      ))}
    </div>
  );
}
