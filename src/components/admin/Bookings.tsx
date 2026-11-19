import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUpRight, CalendarCheck, Search, RefreshCw, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBookings, downloadCsv } from "@/lib/admin-data";
import { NewBookingDialog } from "./NewBookingDialog";
import { paymentStatusLabel } from "@/lib/payment-methods";

const FORM_LABELS: Record<string, string> = { chat: "Live chat booking", booking: "Booking page", home: "Homepage booking", book_now: "Book now popup", prestige: "Prestige enquiry page", admin: "Created by team", website: "Website (older)" };
/** Which form a booking came from; older website bookings predate the label. */
export function bookingForm(b: { details: unknown; request_id: string | null }) {
  const s = (b.details as { formSource?: string } | null)?.formSource;
  return s && s in FORM_LABELS ? s : b.request_id ? "website" : "admin";
}

export function Bookings() {
  const query = useBookings();
  const data = query.data ?? [];
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState("all");
  const rows = data.filter((b) => (filter === "all" || b.status === filter) && (form === "all" || bookingForm(b) === form) && [b.booking_number, b.id.slice(0, 8), b.name, b.email, b.phone, b.pickup, b.dropoff, b.vehicle].join(" ").toLowerCase().includes(q.trim().toLowerCase()));
  return <div className="space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-4"><div><h1 className="font-display text-3xl font-semibold">Bookings</h1><p className="mt-2 text-base text-muted-foreground">Journey requests & scheduled travel</p></div><div className="flex gap-2"><NewBookingDialog /><Button variant="outline" size="icon" title="Refresh bookings" aria-label="Refresh bookings" disabled={query.isFetching} onClick={() => void query.refetch()}><RefreshCw className={query.isFetching ? "animate-spin motion-reduce:animate-none" : ""} /></Button><Button variant="outline" disabled={!rows.length} onClick={() => downloadCsv("bookings.csv", rows.map((b) => ({ Reference: b.id.slice(0, 8).toUpperCase(), Customer: b.name, Email: b.email, Pickup: b.pickup, Destination: b.dropoff, Date: b.pickup_date, Time: b.pickup_time, Vehicle: b.vehicle, Status: b.status, Payment: paymentStatusLabel(b.payment_status) })))}><Download />Export</Button></div></header>
    <div className="flex flex-wrap items-center gap-4"><label className="admin-input-wrap min-w-0 flex-1"><Search className="size-5" /><input aria-label="Search bookings" placeholder="Search customer, reference or journey" value={q} onChange={(e) => setQ(e.target.value)} className="admin-input-bare" /></label><label className="flex items-center gap-3 text-base"><span className="text-muted-foreground">Form</span><select aria-label="Booking form" className="admin-input" value={form} onChange={(e) => setForm(e.target.value)}><option value="all">All forms</option>{Object.entries(FORM_LABELS).map(([k, l]) => <option key={k} value={k}>{l} ({data.filter((b) => bookingForm(b) === k).length})</option>)}</select></label><label className="flex items-center gap-3 text-base"><span className="text-muted-foreground">Status</span><select aria-label="Booking status" className="admin-input" value={filter} onChange={(e) => setFilter(e.target.value)}>{["all", "new", "confirmed", "completed", "cancelled"].map((s) => <option key={s} value={s}>{s === "all" ? "All bookings" : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}</select></label></div>
    {query.isError && <div role="alert" className="flex flex-wrap items-center gap-3 text-destructive"><p>Bookings could not be loaded.</p>{query.isError && <Button variant="outline" onClick={() => void query.refetch()}>Try again</Button>}</div>}
    <div className="flex items-center justify-between"><h2 className="text-xl font-semibold">{filter === "all" ? "All journeys" : `${filter.charAt(0).toUpperCase() + filter.slice(1)} journeys`}</h2><span className="text-base text-muted-foreground">{rows.length} bookings</span></div>
    {query.isLoading ? <p className="py-12 text-center text-muted-foreground">Loading bookings...</p> : !rows.length ? <div className="border-y border-border py-16 text-center"><CalendarCheck className="mx-auto mb-4 size-9 text-primary" /><h3 className="text-xl font-semibold">No bookings found</h3>{(q || filter !== "all") && <Button variant="link" onClick={() => { setQ(""); setFilter("all"); }}>Clear filters</Button>}</div> : <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="hidden grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_minmax(0,0.8fr)_120px_44px] gap-4 border-b border-border bg-muted/40 px-4 py-3 text-sm font-medium text-muted-foreground lg:grid"><span>Customer / Reference</span><span>Journey</span><span>Travel date</span><span>Status</span><span /></div>
      <ul className="divide-y divide-border">{rows.map((b) => <li key={b.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)_44px] items-center gap-x-4 gap-y-2 px-4 py-3 transition-colors hover:bg-primary/5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_minmax(0,0.8fr)_120px_44px]">
        <div className="min-w-0"><Link to="/admin/bookings/$id" params={{ id: b.id }} className="block truncate text-base font-semibold hover:text-primary">{b.name}</Link><p className="mt-1 text-sm text-muted-foreground">{(b.booking_number ?? b.id.slice(0, 8).toUpperCase())} · {FORM_LABELS[bookingForm(b)]}</p></div>
        <div className="col-start-1 row-start-2 min-w-0 lg:col-auto lg:row-auto"><p className="truncate text-sm" title={`${b.pickup || "Not provided"} → ${b.dropoff || "Not provided"}`}>{b.pickup || "Not provided"} → {b.dropoff || "Not provided"}</p></div>
        <div className="col-start-1 row-start-3 flex flex-wrap gap-2 text-sm text-muted-foreground lg:col-auto lg:row-auto lg:block"><p>{b.pickup_date || "Date not set"}</p><p>{b.pickup_time || "Time not set"}</p></div>
        <span className="col-start-1 row-start-4 text-sm font-medium capitalize text-primary lg:col-auto lg:row-auto">{b.status}</span>
        <Button asChild variant="ghost" size="icon" className="col-start-2 row-span-4 row-start-1 lg:col-auto lg:row-span-1 lg:row-auto"><Link to="/admin/bookings/$id" params={{ id: b.id }} aria-label={`Open booking for ${b.name}`} title="Open booking"><ArrowUpRight /></Link></Button>
      </li>)}</ul>
    </div>}

  </div>;
}