import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, CalendarCheck, Search, RefreshCw, Users, CarFront, MapPin, Clock, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useBookings, money, downloadCsv, type Booking } from "@/lib/admin-data";

export function Bookings() {
  const qc = useQueryClient();
  const query = useBookings();
  const data = query.data ?? [];
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState<string | null>(null);
  const rows = data.filter((b) => (filter === "all" || b.status === filter) && [b.id.slice(0, 8), b.name, b.email, b.phone, b.pickup, b.dropoff, b.vehicle].join(" ").toLowerCase().includes(q.trim().toLowerCase()));
  async function status(b: Booking, value: string) {
    setSaving(b.id); setError("");
    try {
      const { error: failure } = await supabase.from("bookings").update({ status: value }).eq("id", b.id);
      if (failure) throw failure;
      await qc.invalidateQueries({ queryKey: ["admin"] });
    } catch { setError("The booking status could not be saved. Please try again."); }
    finally { setSaving(null); }
  }
  return <div className="space-y-7">
    <header className="flex flex-wrap items-start justify-between gap-4"><div><h1 className="font-display text-3xl font-semibold">Bookings</h1><p className="mt-2 text-base text-muted-foreground">Journey requests & scheduled travel</p></div><div className="flex gap-2"><Button variant="outline" size="icon" title="Refresh bookings" aria-label="Refresh bookings" disabled={query.isFetching} onClick={() => void query.refetch()}><RefreshCw className={query.isFetching ? "animate-spin motion-reduce:animate-none" : ""} /></Button><Button variant="outline" disabled={!rows.length} onClick={() => downloadCsv("bookings.csv", rows.map((b) => ({ Reference: b.id.slice(0, 8).toUpperCase(), Customer: b.name, Email: b.email, Pickup: b.pickup, Destination: b.dropoff, Date: b.pickup_date, Time: b.pickup_time, Vehicle: b.vehicle, Status: b.status, Payment: b.payment_status })))}><Download />Export</Button></div></header>
    <div className="grid grid-cols-2 gap-5 border-y border-border py-5 lg:grid-cols-4">{[["Total bookings", data.length], ["New requests", data.filter((b) => b.status === "new").length], ["Confirmed", data.filter((b) => b.status === "confirmed").length], ["Completed", data.filter((b) => b.status === "completed").length]].map(([label, value]) => <div key={label}><p className="text-base text-muted-foreground">{label}</p><p className="mt-2 font-display text-3xl font-semibold">{query.isLoading ? "…" : value}</p></div>)}</div>
    <div className="flex flex-wrap items-center gap-4"><label className="admin-input-wrap min-w-0 flex-1"><Search className="size-5" /><input aria-label="Search bookings" placeholder="Search customer, reference or journey" value={q} onChange={(e) => setQ(e.target.value)} className="admin-input-bare" /></label><label className="flex items-center gap-3 text-base"><span className="text-muted-foreground">Status</span><select aria-label="Booking status" className="admin-input" value={filter} onChange={(e) => setFilter(e.target.value)}>{["all", "new", "confirmed", "completed", "cancelled"].map((s) => <option key={s} value={s}>{s === "all" ? "All bookings" : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}</select></label></div>
    {(error || query.isError) && <div role="alert" className="flex flex-wrap items-center gap-3 text-destructive"><p>{error || "Bookings could not be loaded."}</p>{query.isError && <Button variant="outline" onClick={() => void query.refetch()}>Try again</Button>}</div>}
    <div className="flex items-center justify-between"><h2 className="text-xl font-semibold">{filter === "all" ? "All journeys" : `${filter.charAt(0).toUpperCase() + filter.slice(1)} journeys`}</h2><span className="text-base text-muted-foreground">{rows.length} bookings</span></div>
    {query.isLoading ? <p className="py-12 text-center text-muted-foreground">Loading bookings...</p> : !rows.length ? <div className="border-y border-border py-16 text-center"><CalendarCheck className="mx-auto mb-4 size-9 text-primary" /><h3 className="text-xl font-semibold">No bookings found</h3>{(q || filter !== "all") && <Button variant="link" onClick={() => { setQ(""); setFilter("all"); }}>Clear filters</Button>}</div> : <div className="space-y-4">{rows.map((b) => <article key={b.id} className="grid min-w-0 gap-5 rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/40 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_minmax(0,0.8fr)]">
      <div className="min-w-0"><p className="mb-2 text-sm font-semibold text-primary">{b.id.slice(0, 8).toUpperCase()}</p><h3 className="break-words text-xl font-semibold">{b.name}</h3><p className="mt-1 break-all text-base text-muted-foreground">{b.email}</p><p className="mt-2 text-base text-muted-foreground">{b.phone || "No phone provided"}</p><div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-base"><span className="inline-flex items-center gap-2"><Users className="size-4 text-primary" />{b.passengers ?? "Not recorded"}</span><span className="inline-flex items-center gap-2"><CarFront className="size-4 text-primary" />{b.vehicle || "Not selected"}</span></div></div>
      <div className="min-w-0 space-y-3 lg:border-x lg:border-border lg:px-5"><p className="text-base font-semibold text-primary">{b.journey || b.service || "Journey request"}</p><div className="flex gap-3"><MapPin className="mt-1 size-4 shrink-0 text-primary" /><div className="min-w-0"><p className="text-sm text-muted-foreground">Pickup</p><p className="break-words text-base">{b.pickup || "Not provided"}</p></div></div><div className="flex gap-3"><MapPin className="mt-1 size-4 shrink-0 text-muted-foreground" /><div className="min-w-0"><p className="text-sm text-muted-foreground">Destination</p><p className="break-words text-base">{b.dropoff || "Not provided"}</p></div></div><p className="flex flex-wrap items-center gap-2 text-base"><Clock className="size-4 text-primary" />{b.pickup_date || "Date not set"} · {b.pickup_time || "Time not set"}</p></div>
      <div className="flex min-w-0 flex-col justify-between gap-4"><label className="space-y-2 text-base"><span className="text-muted-foreground">Booking status</span><select aria-label={`Status for ${b.name}`} value={b.status} disabled={saving === b.id} onChange={(e) => void status(b, e.target.value)} className="admin-input">{Array.from(new Set([b.status, "new", "confirmed", "completed", "cancelled"])).map((s) => <option key={s}>{s}</option>)}</select></label><div className="flex flex-wrap justify-between gap-2 text-base"><span className="text-muted-foreground">{b.payment_status}</span><span className="font-semibold">{b.fare === null ? "Fare not set" : money(b.fare)}</span></div><Button asChild className="min-h-11 text-base"><Link to="/admin/bookings/$id" params={{ id: b.id }}>Open booking<ArrowUpRight /></Link></Button></div>
    </article>)}</div>}
  </div>;
}