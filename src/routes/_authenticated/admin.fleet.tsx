import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Plus, Trash2, UserRound, CarFront, Wrench, X, Pencil, ShieldAlert, Search, CalendarClock, Gauge, Star, AlertTriangle, CheckCircle2, Download, ImagePlus, Users, Briefcase, Fuel,
} from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle, Panel, Empty } from "@/components/admin/ui";
import { useChauffeurs, useVehicles, useBookings, cap, money, type Chauffeur, type Vehicle, type Booking } from "@/lib/admin-data";
import { AssignPanel } from "@/components/admin/AssignPanel";
import { vehicleHolder, driverCar, nextJob, fileToDataUrl, STATUS_DOT } from "@/lib/fleet";
import { appAlert, appConfirm, appPrompt } from "@/components/ui/app-dialog";
import { DriverLogin } from "@/components/admin/DriverLogin";

export const Route = createFileRoute("/_authenticated/admin/fleet")({ head: () => ({ meta: [{ title: "Fleet | Yarra Admin" },{ name: "description", content: "Private Yarra Executive Cars fleet management." },{ property: "og:title", content: "Fleet | Yarra Admin" },{ property: "og:description", content: "Private Yarra Executive Cars fleet management." },{ property: "og:type", content: "website" },{ name: "twitter:card", content: "summary" },{ name: "robots", content: "noindex, nofollow" }] }),
  
  component: Fleet,
});

const DRIVER_STATUS = ["available", "on job", "off duty", "on leave", "unavailable"];
const VEHICLE_STATUS = ["ready", "in use", "service", "out of service"];
const MAINT_KINDS = ["service", "repair", "tyres", "detailing", "inspection", "registration", "insurance", "other"];
const TABS = ["Overview", "Dispatch", "Chauffeurs", "Vehicles", "Maintenance", "Compliance"] as const;
type Tab = (typeof TABS)[number];
type Maint = { id: string; vehicle_id: string; kind: string; done_on: string; odometer: number | null; cost: number; vendor: string | null; notes: string | null };

const DAY = 864e5;
const daysTo = (d?: string | null) => (d ? Math.ceil((new Date(d).getTime() - Date.now()) / DAY) : null);
function expiryBadge(d?: string | null) {
  const n = daysTo(d);
  if (n === null) return <span className="text-muted-foreground/40">,</span>;
  const cls = n < 0 ? "bg-destructive/15 text-destructive border-destructive/40" : n <= 30 ? "bg-primary/20 text-primary border-primary/40" : "bg-muted/5 text-muted-foreground/70 border-border/20";
  return <span className={`inline-block rounded-full border px-2 py-0.5 text-[0.65rem] ${cls}`}>{d} · {n < 0 ? `${-n}d overdue` : `${n}d`}</span>;
}
const bookingStart = (b: Booking) => {
  if (!b.pickup_date) return null;
  const t = new Date(`${b.pickup_date}T${(b.pickup_time || "00:00").slice(0, 5)}`);
  return isNaN(t.getTime()) ? null : t.getTime();
};
const csv = (name: string, rows: Record<string, unknown>[]) => {
  if (!rows.length) return void toast.error("Nothing to export");
  const keys = Object.keys(rows[0] ?? {});
  const body = [keys.join(","), ...rows.map((r) => keys.map((k) => `"${String(r[k] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type: "text/csv" }));
  a.download = name; a.click();
};

function useMaint() {
  return useQuery({
    queryKey: ["admin", "fleet_maintenance"],
    queryFn: async () => ((await supabase.from("fleet_maintenance").select("*").order("done_on", { ascending: false })).data ?? []) as Maint[],
  });
}

function Fleet() {
  const qc = useQueryClient();
  const drivers = useChauffeurs().data ?? [];
  const vehicles = useVehicles().data ?? [];
  const bookings = useBookings().data ?? [];
  const maint = useMaint().data ?? [];
  const [tab, setTab] = useState<Tab>("Overview");
  const [edit, setEdit] = useState<{ kind: "driver" | "vehicle" | "maint"; row?: Record<string, unknown> } | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });

  async function del(table: "chauffeurs" | "vehicles" | "fleet_maintenance", id: string) {
    if (!(await appConfirm("Remove this record permanently?"))) return;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return void toast.error(error.message);
    toast.success("Removed"); refresh();
  }
  async function setStatus(table: "chauffeurs" | "vehicles", id: string, status: string) {
    const { error } = await supabase.from(table).update({ status }).eq("id", id);
    if (error) return void toast.error(error.message);
    refresh();
  }

  const alerts = useMemo(() => {
    const out: { who: string; what: string; date: string; days: number }[] = [];
    const push = (who: string, what: string, d?: string | null) => { const n = daysTo(d); if (n !== null && n <= 30) out.push({ who, what, date: d ?? "", days: n }); };
    drivers.forEach((d) => { push(d.name, "Driver licence", d.licence_expiry); push(d.name, "DA accreditation", d.da_expiry); push(d.name, "WWCC", d.wwcc_expiry); });
    vehicles.forEach((v) => {
      const n = `${v.model}${v.rego ? ` (${v.rego})` : ""}`;
      push(n, "Service", v.service_due); push(n, "Registration", v.rego_expiry); push(n, "Insurance", v.insurance_expiry);
      if (v.service_km && v.odometer >= v.service_km - 1000) out.push({ who: n, what: `Service at ${v.service_km.toLocaleString()} km (now ${v.odometer.toLocaleString()} km)`, date: "", days: v.odometer >= v.service_km ? -1 : 0 });
    });
    return out.sort((a, b) => a.days - b.days);
  }, [drivers, vehicles]);

  return (
    <div>
      <PageTitle eyebrow="Operations" title="Chauffeurs & Fleet" action={
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={() => setEdit({ kind: "maint" })} className="btn-outline-light"><Wrench className="size-4" /> Log maintenance</Button>
          <Button variant="ghost" onClick={() => setEdit({ kind: "vehicle" })} className="btn-outline-light"><CarFront className="size-4" /> Add vehicle</Button>
          <Button variant="ghost" onClick={() => setEdit({ kind: "driver" })} className="btn-gold"><Plus className="size-4" /> Add chauffeur</Button>
        </div>} />

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Button variant="ghost" key={t} onClick={() => setTab(t)} className={`rounded-full border px-4 py-2 text-sm transition-all duration-500 ${tab === t ? "border-primary bg-primary text-primary-foreground" : "border-primary/25 text-muted-foreground/75 hover:border-primary/60"}`}>
            {t}{t === "Compliance" && alerts.length > 0 && <span className="ml-2 rounded-full bg-destructive px-1.5 text-[0.6rem] text-foreground">{alerts.length}</span>}
          </Button>))}
      </div>

      {tab === "Overview" && <Overview drivers={drivers} vehicles={vehicles} bookings={bookings} maint={maint} alerts={alerts} go={setTab} />}
      {tab === "Dispatch" && <Dispatch drivers={drivers} vehicles={vehicles} bookings={bookings} refresh={refresh} />}
      {tab === "Chauffeurs" && <Drivers drivers={drivers} vehicles={vehicles} bookings={bookings} onEdit={(row) => setEdit({ kind: "driver", row })} onDel={(id) => del("chauffeurs", id)} onStatus={(id, s) => setStatus("chauffeurs", id, s)} />}
      {tab === "Vehicles" && <Vehicles drivers={drivers} vehicles={vehicles} bookings={bookings} maint={maint} onEdit={(row) => setEdit({ kind: "vehicle", row })} onDel={(id) => del("vehicles", id)} onStatus={(id, s) => setStatus("vehicles", id, s)} />}
      {tab === "Maintenance" && <Maintenance vehicles={vehicles} maint={maint} onEdit={(row) => setEdit({ kind: "maint", row })} onDel={(id) => del("fleet_maintenance", id)} />}
      {tab === "Compliance" && <Compliance alerts={alerts} drivers={drivers} vehicles={vehicles} />}

      {edit && <EditForm kind={edit.kind} row={edit.row} drivers={drivers} vehicles={vehicles} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); refresh(); }} />}
    </div>
  );
}

function Stat({ icon: Icon, label, value, sub }: { icon: typeof UserRound; label: string; value: string | number; sub?: string }) {
  return <Panel className="p-5"><Icon className="size-5 text-primary" /><p className="admin-label mt-3">{label}</p><p className="mt-1 font-display text-2xl text-foreground">{value}</p>{sub && <p className="mt-1 text-xs text-muted-foreground/50">{sub}</p>}</Panel>;
}

function Overview({ drivers, vehicles, bookings, maint, alerts, go }: { drivers: Chauffeur[]; vehicles: Vehicle[]; bookings: Booking[]; maint: Maint[]; alerts: { days: number }[]; go: (t: Tab) => void }) {
  const upcoming = bookings.filter((b) => { const s = bookingStart(b); return s && s > Date.now() && b.status !== "cancelled"; });
  const unassigned = upcoming.filter((b) => !b.chauffeur_id || !b.vehicle_id).length;
  const ytd = maint.filter((m) => m.done_on.startsWith(String(new Date().getFullYear()))).reduce((s, m) => s + Number(m.cost), 0);
  const utilisation = vehicles.length ? Math.round((vehicles.filter((v) => v.status === "in use").length / vehicles.length) * 100) : 0;
  const jobs = drivers.map((d) => ({ label: d.name.split(" ")[0], jobs: bookings.filter((b) => b.chauffeur_id === d.id).length, revenue: bookings.filter((b) => b.chauffeur_id === d.id).reduce((s, b) => s + Number(b.fare ?? 0), 0) }));
  const statusData = VEHICLE_STATUS.map((s) => ({ name: cap(s), value: vehicles.filter((v) => v.status === s).length })).filter((x) => x.value);
  const COLORS = ["var(--primary)", "var(--primary)", "var(--primary)", "var(--destructive)"];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={UserRound} label="Chauffeurs available" value={`${drivers.filter((d) => d.status === "available").length} / ${drivers.length}`} />
        <Stat icon={CarFront} label="Fleet utilisation" value={`${utilisation}%`} sub={`${vehicles.filter((v) => v.status === "ready").length} vehicles ready`} />
        <Stat icon={CalendarClock} label="Upcoming jobs" value={upcoming.length} sub={unassigned ? `${unassigned} need assignment` : "All assigned"} />
        <Stat icon={Wrench} label="Maintenance spend (this year)" value={money(ytd)} />
      </div>
      {(alerts.length > 0 || unassigned > 0) && (
        <Panel className="flex flex-wrap items-center gap-4 p-5">
          <AlertTriangle className="size-5 text-primary" />
          {alerts.length > 0 && <Button variant="ghost" onClick={() => go("Compliance")} className="text-sm text-foreground underline-offset-4 hover:underline">{alerts.length} compliance / service items need attention</Button>}
          {unassigned > 0 && <Button variant="ghost" onClick={() => go("Dispatch")} className="text-sm text-foreground underline-offset-4 hover:underline">{unassigned} upcoming bookings need a chauffeur or vehicle</Button>}
        </Panel>)}
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel className="overflow-hidden"><p className="admin-label px-6 pt-6">Live chauffeur board</p>
          {drivers.length === 0 ? <Empty text="No chauffeurs yet." /> : <div className="mt-3">{[...drivers].sort((a, b) => a.status.localeCompare(b.status)).map((d) => {
            const car = driverCar(d, vehicles, bookings); const nj = nextJob("chauffeur_id", d.id, bookings);
            return (<div key={d.id} className="flex items-center gap-3 border-t border-primary/10 px-6 py-3">
              {d.photo_url ? <img src={d.photo_url} alt="" className="size-9 rounded-full object-cover" /> : <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground font-display">{d.name.charAt(0)}</span>}
              <div className="min-w-0 flex-1"><p className="text-sm text-foreground">{d.name}</p><p className="truncate text-xs text-muted-foreground/55">{car ? `Has ${car.model}${car.rego ? ` (${car.rego})` : ""}` : "No car"}{nj ? ` · next: ${nj.pickup_date} ${nj.pickup_time ?? ""}` : ""}</p></div>
              <span className="flex items-center gap-1.5 rounded-full border border-primary/20 px-2.5 py-1 text-[0.65rem] text-muted-foreground/80"><span className={`size-2 rounded-full ${STATUS_DOT[d.status] ?? "bg-primary"}`} />{cap(d.status)}</span>
            </div>);
          })}</div>}
        </Panel>
        <Panel className="overflow-hidden"><p className="admin-label px-6 pt-6">Live vehicle board</p>
          {vehicles.length === 0 ? <Empty text="No vehicles yet." /> : <div className="mt-3">{[...vehicles].sort((a, b) => a.status.localeCompare(b.status)).map((v) => {
            const h = vehicleHolder(v, drivers, bookings); const nj = nextJob("vehicle_id", v.id, bookings);
            return (<div key={v.id} className="flex items-center gap-3 border-t border-primary/10 px-6 py-3">
              {v.image_url ? <img src={v.image_url} alt="" className="h-9 w-12 rounded-md bg-primary/5 object-contain" /> : <span className="grid h-9 w-12 place-items-center rounded-md bg-primary/10"><CarFront className="size-4 text-primary" /></span>}
              <div className="min-w-0 flex-1"><p className="text-sm text-foreground">{v.model}{v.rego ? ` · ${v.rego}` : ""}</p><p className="truncate text-xs text-muted-foreground/55">{h ? `With ${h.driver.name}${h.onJob ? " (on job)" : ""}` : "Not assigned to anyone"}{nj ? ` · next: ${nj.pickup_date}` : ""}</p></div>
              <span className="flex items-center gap-1.5 rounded-full border border-primary/20 px-2.5 py-1 text-[0.65rem] text-muted-foreground/80"><span className={`size-2 rounded-full ${STATUS_DOT[v.status] ?? "bg-primary"}`} />{cap(v.status)}</span>
            </div>);
          })}</div>}
        </Panel>
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Panel className="p-6 xl:col-span-2"><p className="admin-label">Jobs & revenue per chauffeur</p>
          {jobs.length ? <div className="mt-4 h-64"><ResponsiveContainer><BarChart data={jobs}><CartesianGrid vertical={false} strokeDasharray="3 5" stroke="var(--primary)" /><XAxis dataKey="label" axisLine={false} tickLine={false} /><YAxis yAxisId="a" allowDecimals={false} axisLine={false} tickLine={false} /><YAxis yAxisId="b" orientation="right" axisLine={false} tickLine={false} /><Tooltip formatter={(v: number, n: string) => (n === "revenue" ? money(v) : v)} /><Bar yAxisId="a" dataKey="jobs" fill="var(--primary)" radius={[6, 6, 0, 0]} /><Bar yAxisId="b" dataKey="revenue" fill="var(--primary)" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div> : <Empty text="Add chauffeurs to see performance." />}
        </Panel>
        <Panel className="p-6"><p className="admin-label">Fleet status</p>
          {statusData.length ? <div className="mt-4 h-64"><ResponsiveContainer><PieChart><Pie data={statusData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={3}>{statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div> : <Empty text="No vehicles yet." />}
        </Panel>
      </div>
    </div>
  );
}

function Dispatch({ drivers, vehicles, bookings, refresh }: { drivers: Chauffeur[]; vehicles: Vehicle[]; bookings: Booking[]; refresh: () => void }) {
  const [range, setRange] = useState<"today" | "week" | "all">("week");
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const openB = bookings.find((b) => b.id === openId) ?? null;
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const end = range === "today" ? now.getTime() + DAY : range === "week" ? now.getTime() + 7 * DAY : Infinity;
  const list = bookings
    .filter((b) => b.status !== "cancelled")
    .map((b) => ({ b, s: bookingStart(b) }))
    .filter(({ s }) => s !== null && s >= now.getTime() && s < end)
    .filter(({ b }) => !onlyOpen || !b.chauffeur_id || !b.vehicle_id)
    .sort((a, b) => (a.s ?? 0) - (b.s ?? 0));

  const clash = (b: Booking, field: "chauffeur_id" | "vehicle_id", id: string) => {
    const s = bookingStart(b); if (!s) return null;
    return bookings.find((o) => o.id !== b.id && o.status !== "cancelled" && o[field] === id && Math.abs((bookingStart(o) ?? -1e15) - s) < 2 * 36e5) ?? null;
  };
  async function assign(b: Booking, field: "chauffeur_id" | "vehicle_id", id: string) {
    if (id) {
      const c = clash(b, field, id);
      if (c && !(await appConfirm(`Possible clash: already on ${c.name}'s job at ${c.pickup_time} on ${c.pickup_date}. Assign anyway?`))) return;
      const off = field === "chauffeur_id" ? drivers.find((d) => d.id === id)?.status : vehicles.find((v) => v.id === id)?.status;
      if (off && ["off duty", "on leave", "service", "out of service"].includes(off) && !(await appConfirm(`This is currently marked "${off}". Assign anyway?`))) return;
    }
    const patch: Partial<Booking> = { [field]: id || null };
    if (field === "chauffeur_id" && id && !b.vehicle_id) { const dv = vehicles.find((v) => v.default_chauffeur_id === id); if (dv) patch.vehicle_id = dv.id; }
    if (id && b.status === "new") patch.status = "confirmed";
    const { error } = await supabase.from("bookings").update(patch).eq("id", b.id);
    if (error) return void toast.error(error.message);
    toast.success("Assignment saved"); refresh();
  }
  async function autoAssign() {
    let n = 0;
    for (const { b } of list) {
      if (b.chauffeur_id && b.vehicle_id) continue;
      const patch: Partial<Booking> = {};
      if (!b.chauffeur_id) { const d = drivers.find((d) => d.status === "available" && !clash(b, "chauffeur_id", d.id)); if (d) patch.chauffeur_id = d.id; }
      const cid = patch.chauffeur_id ?? b.chauffeur_id;
      if (!b.vehicle_id) {
        const pref = vehicles.find((v) => v.default_chauffeur_id === cid && v.status === "ready" && !clash(b, "vehicle_id", v.id));
        const match = vehicles.find((v) => v.status === "ready" && !clash(b, "vehicle_id", v.id) && (!b.vehicle || (v.category ?? "").toLowerCase().includes(b.vehicle.toLowerCase().split(" ")[0] ?? "")));
        const any = vehicles.find((v) => v.status === "ready" && !clash(b, "vehicle_id", v.id));
        const v = pref ?? match ?? any; if (v) patch.vehicle_id = v.id;
      }
      if (Object.keys(patch).length) { if (b.status === "new") patch.status = "confirmed"; await supabase.from("bookings").update(patch).eq("id", b.id); n++; }
    }
    toast.success(n ? `Auto-assigned ${n} booking(s)` : "Nothing could be auto-assigned"); refresh();
  }

  return (
    <Panel className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 p-6">
        <p className="admin-label mr-auto">Dispatch board</p>
        {(["today", "week", "all"] as const).map((r) => <Button variant="ghost" key={r} onClick={() => setRange(r)} className={`rounded-full border px-3 py-1 text-xs ${range === r ? "border-primary text-primary" : "border-primary/20 text-muted-foreground/60"}`}>{r === "week" ? "Next 7 days" : cap(r === "all" ? "all upcoming" : r)}</Button>)}
        <label className="flex items-center gap-2 text-xs text-muted-foreground/70"><input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} /> Unassigned only</label>
        <Button variant="ghost" onClick={autoAssign} className="btn-gold !py-2 text-xs">Smart auto-assign</Button>
      </div>
      {list.length === 0 ? <Empty text="No upcoming bookings in this range." /> : (
        <div className="overflow-x-auto"><table className="admin-stack admin-stack-wide w-full min-w-[900px] text-sm">
          <thead><tr className="text-left text-[0.65rem] uppercase tracking-wider text-muted-foreground/50"><th className="px-6 py-2">When</th><th>Customer</th><th>Route</th><th>Requested</th><th>Chauffeur</th><th>Vehicle</th><th className="pr-6" /></tr></thead>
          <tbody>{list.map(({ b }) => {
            const cc = b.chauffeur_id ? clash(b, "chauffeur_id", b.chauffeur_id) : null;
            const vc = b.vehicle_id ? clash(b, "vehicle_id", b.vehicle_id) : null;
            return (
              <tr key={b.id} className="border-t border-primary/10 align-top">
                <td className="px-6 py-3 text-foreground">{b.pickup_date}<div className="text-xs text-muted-foreground/50">{b.pickup_time}</div></td>
                <td className="py-3 text-foreground">{b.name}<div className="text-xs text-muted-foreground/50">{b.phone}</div></td>
                <td className="max-w-[220px] py-3 text-xs text-muted-foreground/70">{b.pickup}<br />→ {b.dropoff}</td>
                <td className="py-3 text-xs text-muted-foreground/70">{b.vehicle || ","}<br />{b.passengers ? `${b.passengers} pax` : ""}</td>
                <td className="py-3"><select value={b.chauffeur_id ?? ""} onChange={(e) => assign(b, "chauffeur_id", e.target.value)} className={`admin-input !mt-0 w-40 !py-1.5 text-xs ${!b.chauffeur_id ? "!border-primary" : ""}`}><option value="">, Unassigned ,</option>{drivers.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.status})</option>)}</select>{cc && <p className="mt-1 text-[0.65rem] text-destructive">Clash with {cc.name}</p>}</td>
                <td className="py-3"><select value={b.vehicle_id ?? ""} onChange={(e) => assign(b, "vehicle_id", e.target.value)} className={`admin-input !mt-0 w-44 !py-1.5 text-xs ${!b.vehicle_id ? "!border-primary" : ""}`}><option value="">, Unassigned ,</option>{vehicles.map((v) => <option key={v.id} value={v.id}>{v.model}{v.rego ? ` · ${v.rego}` : ""} ({v.status})</option>)}</select>{vc && <p className="mt-1 text-[0.65rem] text-destructive">Clash with {vc.name}</p>}{b.vehicle_id && (() => { const v = vehicles.find((x) => x.id === b.vehicle_id); const h = v && vehicleHolder(v, drivers, bookings); return h && h.driver.id !== b.chauffeur_id ? <p className="mt-1 text-[0.65rem] text-muted-foreground/55">Usually with {h.driver.name}</p> : null; })()}</td>
                <td className="py-3 pr-6"><Button variant="ghost" onClick={() => setOpenId(b.id)} className="btn-outline-light !px-3 !py-1.5 text-xs">Open</Button></td>
              </tr>);
          })}</tbody>
        </table></div>)}
      {openB && (
        <div className="fixed inset-0 z-50 flex justify-end bg-foreground/50 backdrop-blur-sm" onClick={() => setOpenId(null)}>
          <div className="admin-glass h-full w-full max-w-lg overflow-y-auto rounded-l-3xl p-8" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-start justify-between"><div><p className="admin-label">{openB.pickup_date} {openB.pickup_time}</p><h2 className="font-display text-2xl text-foreground">{openB.name}</h2><p className="mt-1 text-xs text-muted-foreground/55">{openB.pickup} → {openB.dropoff}</p></div><Button variant="ghost" onClick={() => setOpenId(null)}><X className="size-5 text-muted-foreground/60" /></Button></div>
            <AssignPanel booking={openB} drivers={drivers} vehicles={vehicles} bookings={bookings} onSaved={refresh} />
          </div>
        </div>)}
    </Panel>
  );
}

function Toolbar({ q, setQ, status, setStatus, options, onExport }: { q: string; setQ: (s: string) => void; status: string; setStatus: (s: string) => void; options: string[]; onExport: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 p-6 pb-3">
      <div className="relative flex-1"><span className="admin-input-wrap"><Search className="size-4" /><input aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="admin-input-bare" /></span></div>
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="admin-input !mt-0 w-40"><option value="">All statuses</option>{options.map((s) => <option key={s} value={s}>{cap(s)}</option>)}</select>
      <Button variant="ghost" onClick={onExport} className="btn-outline-light !py-2 text-xs"><Download className="size-4" /> CSV</Button>
    </div>);
}

function Drivers({ drivers, vehicles, bookings, onEdit, onDel, onStatus }: { drivers: Chauffeur[]; vehicles: Vehicle[]; bookings: Booking[]; onEdit: (r: Chauffeur) => void; onDel: (id: string) => void; onStatus: (id: string, s: string) => void }) {
  const [q, setQ] = useState(""); const [st, setSt] = useState("");
  const list = drivers.filter((d) => (!st || d.status === st) && JSON.stringify(d).toLowerCase().includes(q.toLowerCase()));
  return (
    <Panel className="overflow-hidden">
      <Toolbar q={q} setQ={setQ} status={st} setStatus={setSt} options={DRIVER_STATUS} onExport={() => csv("chauffeurs.csv", list.map(({ id: _i, ...r }) => r))} />
      {list.length === 0 ? <Empty text="No chauffeurs found." /> : <div className="grid gap-4 p-6 pt-3 md:grid-cols-2 2xl:grid-cols-3">{list.map((d) => {
        const mine = bookings.filter((b) => b.chauffeur_id === d.id);
        const done = mine.filter((b) => b.status === "completed").length;
        const rev = mine.reduce((s, b) => s + Number(b.fare ?? 0), 0);
        const next = mine.map((b) => ({ b, s: bookingStart(b) })).filter((x) => x.s && x.s > Date.now()).sort((a, b) => (a.s ?? 0) - (b.s ?? 0))[0];
        const car = driverCar(d, vehicles, bookings);
        const expired = [d.licence_expiry, d.da_expiry, d.wwcc_expiry].some((x) => (daysTo(x) ?? 1) < 0);
        return (
          <div key={d.id} className="rounded-lg border border-primary/15 p-5 transition-all duration-500 hover:border-primary/40">
            <div className="flex items-start gap-3">
              {d.photo_url ? <img src={d.photo_url} alt="" className="size-12 shrink-0 rounded-full object-cover" /> : <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground font-display text-lg text-foreground">{d.name.charAt(0)}</span>}
              <div className="min-w-0 flex-1"><p className="truncate text-foreground">{d.name}</p><p className="truncate text-xs text-muted-foreground/55">{[d.phone, d.email].filter(Boolean).join(" · ") || "No contact"}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-primary"><Star className="size-3 fill-current" /> {Number(d.rating).toFixed(1)}{d.languages && <span className="text-muted-foreground/50"> · {d.languages}</span>}</p></div>
              <Button variant="ghost" onClick={() => onEdit(d)} className="text-muted-foreground/60 hover:text-primary"><Pencil className="size-4" /></Button>
              <Button variant="ghost" onClick={() => onDel(d.id)} className="text-destructive/70 hover:text-destructive"><Trash2 className="size-4" /></Button>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[["Jobs", mine.length], ["Completed", done], ["Revenue", money(rev)]].map(([l, v]) => <div key={l as string} className="rounded-lg bg-primary/5 py-2"><p className="text-[0.6rem] uppercase tracking-wider text-muted-foreground/50">{l}</p><p className="text-sm text-foreground">{v}</p></div>)}
            </div>
            <div className="mt-3 space-y-1 text-xs text-muted-foreground/65">
              <p>Next job: {next ? `${next.b.pickup_date} ${next.b.pickup_time ?? ""} , ${next.b.name}` : "none"}</p>
              <p>Car now: {car ? `${car.model}${car.rego ? ` (${car.rego})` : ""}` : ","}</p>
              {Number(d.hourly_rate) > 0 && <p>Rate: {money(d.hourly_rate)}/hr</p>}
            </div>
            <div className="mt-4 flex items-center justify-between gap-2">
              {expired ? <span className="flex items-center gap-1 text-xs text-destructive"><ShieldAlert className="size-3.5" /> Document expired</span> : <span className="flex items-center gap-1 text-xs text-muted-foreground/60"><CheckCircle2 className="size-3.5 text-primary" /> Compliant</span>}
              <select value={d.status} onChange={(e) => onStatus(d.id, e.target.value)} className="admin-input !mt-0 w-32 !py-1.5 text-xs">{DRIVER_STATUS.map((s) => <option key={s} value={s}>{cap(s)}</option>)}</select>
            </div>
            <DriverLogin id={d.id} />
          </div>);
      })}</div>}
    </Panel>);
}

function Vehicles({ drivers, vehicles, bookings, maint, onEdit, onDel, onStatus }: { drivers: Chauffeur[]; vehicles: Vehicle[]; bookings: Booking[]; maint: Maint[]; onEdit: (r: Vehicle) => void; onDel: (id: string) => void; onStatus: (id: string, s: string) => void }) {
  const [q, setQ] = useState(""); const [st, setSt] = useState("");
  const list = vehicles.filter((v) => (!st || v.status === st) && JSON.stringify(v).toLowerCase().includes(q.toLowerCase()));
  return (
    <Panel className="overflow-hidden">
      <Toolbar q={q} setQ={setQ} status={st} setStatus={setSt} options={VEHICLE_STATUS} onExport={() => csv("vehicles.csv", list.map(({ id: _i, default_chauffeur_id: _d, ...r }) => r))} />
      {list.length === 0 ? <Empty text="No vehicles found." /> : <div className="grid gap-4 p-6 pt-3 md:grid-cols-2 2xl:grid-cols-3">{list.map((v) => {
        const jobs = bookings.filter((b) => b.vehicle_id === v.id);
        const rev = jobs.reduce((s, b) => s + Number(b.fare ?? 0), 0);
        const cost = maint.filter((m) => m.vehicle_id === v.id).reduce((s, m) => s + Number(m.cost), 0);
        const drv = drivers.find((d) => d.id === v.default_chauffeur_id);
        const kmPct = v.service_km ? Math.min(100, Math.round((v.odometer / v.service_km) * 100)) : null;
        return (
          <div key={v.id} className="overflow-hidden rounded-lg border border-primary/15 p-5 transition-all duration-500 hover:border-primary/40">
            {v.image_url ? <img src={v.image_url} alt={v.model} className="-mx-5 -mt-5 mb-4 h-44 w-[calc(100%+2.5rem)] rounded-t-2xl bg-primary/5 object-contain" /> : <div className="-mx-5 -mt-5 mb-4 grid h-28 place-items-center rounded-t-2xl bg-primary/5"><CarFront className="size-10 text-primary/60" /></div>}
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1"><p className="truncate text-foreground">{[v.year, v.make, v.model].filter(Boolean).join(" ")}</p><p className="truncate text-xs text-muted-foreground/55">{[v.rego, v.category, v.colour].filter(Boolean).join(" · ") || ","}</p>
                <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted-foreground/50"><span className="flex items-center gap-1"><Users className="size-3" />{v.seats}</span><span className="flex items-center gap-1"><Briefcase className="size-3" />{v.luggage}</span>{v.fuel_type && <span className="flex items-center gap-1"><Fuel className="size-3" />{v.fuel_type}</span>}{v.transmission && <span>{v.transmission}</span>}</p>
                {(() => { const h = vehicleHolder(v, drivers, bookings); return <p className="mt-1 text-xs text-primary">{h ? `With ${h.driver.name}${h.onJob ? " · on job" : ""}` : drv ? `Regular: ${drv.name}` : "No chauffeur"}</p>; })()}</div>
              <Button variant="ghost" onClick={() => onEdit(v)} className="text-muted-foreground/60 hover:text-primary"><Pencil className="size-4" /></Button>
              <Button variant="ghost" onClick={() => onDel(v.id)} className="text-destructive/70 hover:text-destructive"><Trash2 className="size-4" /></Button>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[["Jobs", jobs.length], ["Revenue", money(rev)], ["Upkeep", money(cost)]].map(([l, val]) => <div key={l as string} className="rounded-lg bg-primary/5 py-2"><p className="text-[0.6rem] uppercase tracking-wider text-muted-foreground/50">{l}</p><p className="text-sm text-foreground">{val}</p></div>)}
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground/65"><Gauge className="size-3.5 text-primary" /> {v.odometer.toLocaleString()} km{v.service_km ? ` / service at ${v.service_km.toLocaleString()} km` : ""}</div>
            {kmPct !== null && <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-primary/10"><div className={`h-full rounded-full ${kmPct >= 95 ? "bg-destructive" : "bg-primary"}`} style={{ width: `${kmPct}%` }} /></div>}
            <div className="mt-3 space-y-1 text-xs text-muted-foreground/65">
              <p className="flex justify-between">Service {expiryBadge(v.service_due)}</p>
              <p className="flex justify-between">Rego {expiryBadge(v.rego_expiry)}</p>
              <p className="flex justify-between">Insurance {expiryBadge(v.insurance_expiry)}</p>
            </div>
            <select value={v.status} onChange={(e) => onStatus(v.id, e.target.value)} className="admin-input mt-4 w-full !py-1.5 text-xs">{VEHICLE_STATUS.map((s) => <option key={s} value={s}>{cap(s)}</option>)}</select>
          </div>);
      })}</div>}
    </Panel>);
}

function Maintenance({ vehicles, maint, onEdit, onDel }: { vehicles: Vehicle[]; maint: Maint[]; onEdit: (r: Maint) => void; onDel: (id: string) => void }) {
  const [vf, setVf] = useState("");
  const list = maint.filter((m) => !vf || m.vehicle_id === vf);
  const name = (id: string) => { const v = vehicles.find((x) => x.id === id); return v ? `${v.model}${v.rego ? ` (${v.rego})` : ""}` : ","; };
  const byKind = MAINT_KINDS.map((k) => ({ label: cap(k), cost: list.filter((m) => m.kind === k).reduce((s, m) => s + Number(m.cost), 0) })).filter((x) => x.cost);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={Wrench} label="Records" value={list.length} />
        <Stat icon={Wrench} label="Total spend" value={money(list.reduce((s, m) => s + Number(m.cost), 0))} />
        <Stat icon={Wrench} label="Avg per job" value={money(list.length ? list.reduce((s, m) => s + Number(m.cost), 0) / list.length : 0)} />
      </div>
      {byKind.length > 0 && <Panel className="p-6"><p className="admin-label">Spend by type</p><div className="mt-4 h-52"><ResponsiveContainer><BarChart data={byKind}><CartesianGrid vertical={false} strokeDasharray="3 5" stroke="var(--primary)" /><XAxis dataKey="label" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip formatter={(v: number) => money(v)} /><Bar dataKey="cost" fill="var(--primary)" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></Panel>}
      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 p-6 pb-3"><p className="admin-label mr-auto">Maintenance log</p>
          <select value={vf} onChange={(e) => setVf(e.target.value)} className="admin-input !mt-0 w-56"><option value="">All vehicles</option>{vehicles.map((v) => <option key={v.id} value={v.id}>{name(v.id)}</option>)}</select>
          <Button variant="ghost" onClick={() => csv("maintenance.csv", list.map((m) => ({ vehicle: name(m.vehicle_id), type: m.kind, date: m.done_on, odometer: m.odometer, cost: m.cost, vendor: m.vendor, notes: m.notes })))} className="btn-outline-light !py-2 text-xs"><Download className="size-4" /> CSV</Button>
        </div>
        {list.length === 0 ? <Empty text="No maintenance logged yet." /> : <div className="overflow-x-auto"><table className="admin-stack admin-stack-wide w-full min-w-[760px] text-sm">
          <thead><tr className="text-left text-[0.65rem] uppercase tracking-wider text-muted-foreground/50"><th className="px-6 py-2">Date</th><th>Vehicle</th><th>Type</th><th>Odometer</th><th>Vendor</th><th>Cost</th><th className="pr-6" /></tr></thead>
          <tbody>{list.map((m) => <tr key={m.id} className="border-t border-primary/10"><td className="px-6 py-3 text-foreground">{m.done_on}</td><td className="text-muted-foreground/80">{name(m.vehicle_id)}</td><td className="text-muted-foreground/80">{cap(m.kind)}</td><td className="text-muted-foreground/70">{m.odometer?.toLocaleString() ?? ","}</td><td className="text-muted-foreground/70">{m.vendor || ","}</td><td className="text-foreground">{money(m.cost)}</td><td className="pr-6 text-right"><Button variant="ghost" onClick={() => onEdit(m)} className="mr-3 text-muted-foreground/60 hover:text-primary"><Pencil className="size-4" /></Button><Button variant="ghost" onClick={() => onDel(m.id)} className="text-destructive/70 hover:text-destructive"><Trash2 className="size-4" /></Button></td></tr>)}</tbody>
        </table></div>}
      </Panel>
    </div>);
}

function Compliance({ alerts, drivers, vehicles }: { alerts: { who: string; what: string; date: string; days: number }[]; drivers: Chauffeur[]; vehicles: Vehicle[] }) {
  return (
    <div className="space-y-6">
      <Panel className="overflow-hidden"><p className="admin-label px-6 pt-6">Needs attention (expired or due within 30 days)</p>
        {alerts.length === 0 ? <Empty text="Everything is up to date." /> : alerts.map((a, i) => (
          <div key={i} className="flex items-center gap-3 border-t border-primary/10 px-6 py-3 first-of-type:mt-3">
            <ShieldAlert className={`size-4 ${a.days < 0 ? "text-destructive" : "text-primary"}`} />
            <p className="flex-1 text-sm text-foreground">{a.who} , <span className="text-muted-foreground/70">{a.what}</span></p>
            {a.date ? expiryBadge(a.date) : <span className="text-xs text-muted-foreground/60">{a.days < 0 ? "Overdue" : "Due soon"}</span>}
          </div>))}
      </Panel>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel className="overflow-x-auto"><p className="admin-label px-6 pt-6">Chauffeur documents</p>
          <table className="admin-stack mt-3 w-full min-w-[520px] text-xs"><thead><tr className="text-left uppercase tracking-wider text-muted-foreground/50"><th className="px-6 py-2">Name</th><th>Licence</th><th>DA</th><th className="pr-6">WWCC</th></tr></thead>
            <tbody>{drivers.map((d) => <tr key={d.id} className="border-t border-primary/10"><td className="px-6 py-3 text-foreground">{d.name}</td><td>{expiryBadge(d.licence_expiry)}</td><td>{expiryBadge(d.da_expiry)}</td><td className="pr-6">{expiryBadge(d.wwcc_expiry)}</td></tr>)}</tbody></table>
        </Panel>
        <Panel className="overflow-x-auto"><p className="admin-label px-6 pt-6">Vehicle documents</p>
          <table className="admin-stack mt-3 w-full min-w-[520px] text-xs"><thead><tr className="text-left uppercase tracking-wider text-muted-foreground/50"><th className="px-6 py-2">Vehicle</th><th>Service</th><th>Rego</th><th className="pr-6">Insurance</th></tr></thead>
            <tbody>{vehicles.map((v) => <tr key={v.id} className="border-t border-primary/10"><td className="px-6 py-3 text-foreground">{v.model}</td><td>{expiryBadge(v.service_due)}</td><td>{expiryBadge(v.rego_expiry)}</td><td className="pr-6">{expiryBadge(v.insurance_expiry)}</td></tr>)}</tbody></table>
        </Panel>
      </div>
    </div>);
}

type Field = [key: string, label: string, type?: string, opts?: [string, string][]];
const sec = (l: string): Field => [`__${l}`, l, "section"];
function EditForm({ kind, row, drivers, vehicles, onClose, onSaved }: { kind: "driver" | "vehicle" | "maint"; row?: Record<string, unknown> | undefined; drivers: Chauffeur[]; vehicles: Vehicle[]; onClose: () => void; onSaved: () => void }) {
  const init: Record<string, string> = {};
  Object.entries(row ?? {}).forEach(([k, v]) => { if (v !== null && v !== undefined) init[k] = String(v); });
  const [f, setF] = useState<Record<string, string>>(init);
  const [busy, setBusy] = useState(false);
  const fields: Field[] = kind === "driver" ? [
    ["photo_url", "Photo", "image"],
    sec("Personal details"), ["name", "Full name *"], ["phone", "Phone"], ["email", "Email", "email"], ["address", "Address"], ["languages", "Languages"], ["emergency_contact", "Emergency contact"],
    sec("Licences & checks"), ["licence", "Driver licence no."], ["licence_expiry", "Licence expiry", "date"], ["da_number", "DA / VHA accreditation no."], ["da_expiry", "DA expiry", "date"], ["wwcc_expiry", "Working With Children Check expiry", "date"],
    sec("Work"), ["hourly_rate", "Hourly rate (AUD)", "number"], ["rating", "Rating (1–5)", "number"], ["status", "Status", "select", DRIVER_STATUS.map((s) => [s, cap(s)])], ["notes", "Notes", "textarea"],
  ] : kind === "vehicle" ? [
    ["image_url", "Car photo", "image"],
    sec("Vehicle"), ["make", "Make (e.g. Mercedes-Benz)"], ["model", "Model *"], ["year", "Year", "number"], ["colour", "Colour"],
    ["category", "Category", "select", ["Executive Sedan", "Premium Sedan", "Luxury SUV", "Luxury MPV", "People Mover"].map((c) => [c, c])], ["status", "Status", "select", VEHICLE_STATUS.map((s) => [s, cap(s)])],
    sec("Specs & comfort"), ["seats", "Passenger seats", "number"], ["luggage", "Luggage capacity (bags)", "number"], ["fuel_type", "Fuel", "select", ["Petrol", "Diesel", "Hybrid", "Electric"].map((c) => [c, c])],
    ["transmission", "Transmission", "select", [["Automatic", "Automatic"], ["Manual", "Manual"]]], ["engine", "Engine (e.g. 2.0L turbo)"], ["features", "Features (Wi-Fi, water, child seat, leather…)", "textarea"],
    sec("Registration & identity"), ["rego", "Registration plate"], ["vin", "VIN"], ["rego_expiry", "Rego expiry", "date"], ["insurance_expiry", "Insurance expiry", "date"],
    sec("Servicing"), ["odometer", "Odometer (km)", "number"], ["service_km", "Next service at (km)", "number"], ["service_due", "Next service date", "date"],
    sec("Ownership"), ["purchase_date", "Purchase date", "date"], ["purchase_price", "Purchase price (AUD)", "number"], ["default_chauffeur_id", "Regular chauffeur", "select", drivers.map((d) => [d.id, d.name])], ["notes", "Notes", "textarea"],
  ] : [
    ["vehicle_id", "Vehicle *", "select", vehicles.map((v) => [v.id, `${v.model}${v.rego ? ` (${v.rego})` : ""}`])], ["kind", "Type", "select", MAINT_KINDS.map((k) => [k, cap(k)])],
    ["done_on", "Date", "date"], ["odometer", "Odometer (km)", "number"], ["cost", "Cost (AUD)", "number"], ["vendor", "Workshop / vendor"], ["notes", "Notes", "textarea"],
  ];
  const table = kind === "driver" ? "chauffeurs" : kind === "vehicle" ? "vehicles" : "fleet_maintenance";
  const NUM = ["hourly_rate", "rating", "year", "seats", "luggage", "odometer", "service_km", "cost", "purchase_price"];

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const req = kind === "driver" ? "name" : kind === "vehicle" ? "model" : "vehicle_id";
    if (!f[req]) return void toast.error("Please fill the required field");
    const payload: Record<string, unknown> = {};
    fields.forEach(([k, , t]) => { if (t === "section") return; const v = (f[k] ?? "").trim(); payload[k] = v === "" ? (["seats", "luggage", "odometer", "hourly_rate", "cost"].includes(k) ? 0 : k === "rating" ? 5 : k === "status" || k === "kind" ? undefined : null) : NUM.includes(k) ? Number(v) : v; if (payload[k] === undefined) delete payload[k]; });
    setBusy(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const q = supabase.from(table) as any;
    const { error } = row?.["id"] ? await q.update(payload).eq("id", row["id"]) : await q.insert(payload);
    if (!error && kind === "maint" && payload["odometer"]) {
      const v = vehicles.find((x) => x.id === payload["vehicle_id"]);
      if (v && Number(payload["odometer"]) > v.odometer) await supabase.from("vehicles").update({ odometer: Number(payload["odometer"]) }).eq("id", v.id);
    }
    setBusy(false);
    if (error) return void toast.error(error.message);
    toast.success("Saved"); onSaved();
  }
  const title = `${row ? "Edit" : "Add"} ${kind === "driver" ? "chauffeur" : kind === "vehicle" ? "vehicle" : "maintenance record"}`;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="admin-glass max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg p-8">
        <div className="mb-5 flex items-center justify-between"><h2 className="font-display text-2xl text-foreground">{title}</h2><Button variant="ghost" type="button" onClick={onClose}><X className="size-5 text-muted-foreground/60" /></Button></div>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([k, l, t, opts]) => t === "section" ? <p key={k} className="mt-3 border-b border-primary/15 pb-1 font-display text-xs uppercase tracking-[0.2em] text-primary sm:col-span-2">{l}</p> : t === "image" ? (
            <div key={k} className="sm:col-span-2"><span className="admin-label">{l}</span>
              <label className="mt-2 flex cursor-pointer items-center gap-4 rounded-lg border border-dashed border-primary/40 p-4 transition-colors duration-500 hover:bg-primary/5">
                {f[k] ? <img src={f[k]} alt="" className={kind === "driver" ? "size-20 rounded-full object-cover" : "h-28 w-44 rounded-lg bg-primary/5 object-contain"} /> : <span className="grid h-20 w-28 place-items-center rounded-lg bg-primary/10"><ImagePlus className="size-6 text-primary" /></span>}
                <span className="text-sm text-muted-foreground/70">{f[k] ? "Click to change photo" : "Click to upload a photo (JPG/PNG)"}</span>
                <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; try { setF({ ...f, [k]: await fileToDataUrl(file, kind === "driver" ? 400 : 1200) }); } catch { toast.error("Could not read that image"); } }} />
              </label>
              {f[k] && <Button variant="ghost" type="button" onClick={() => setF({ ...f, [k]: "" })} className="mt-1 text-xs text-destructive">Remove photo</Button>}
            </div>) : (
            <label key={k} className={`block ${t === "textarea" ? "sm:col-span-2" : ""}`}><span className="admin-label">{l}</span>
              {t === "select" ? <select value={f[k] ?? ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="admin-input"><option value="">,</option>{(opts ?? []).map(([v, lb]) => <option key={v} value={v}>{lb}</option>)}</select>
                : t === "textarea" ? <textarea rows={3} value={f[k] ?? ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="admin-input" />
                  : <input type={t ?? "text"} step="any" value={f[k] ?? ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="admin-input" />}
            </label>))}
        </div>
        <Button variant="ghost" disabled={busy} className="btn-gold mt-6 w-full justify-center">{busy ? "Saving…" : "Save"}</Button>
      </form>
    </div>
  );
}
