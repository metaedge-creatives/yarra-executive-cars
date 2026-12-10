import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, FileText, Printer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useBookings, useChauffeurs, useVehicles, money, type Booking } from "@/lib/admin-data";
import { bookingDetailOptions } from "@/lib/booking-detail-query";
import { bookingFieldGroups, bookingFieldValue, displayBookingValue, savedBookingFields } from "@/lib/booking-detail";
import { paymentMethodLabel, paymentStatusLabel } from "@/lib/payment-methods";
import { AssignPanel } from "./AssignPanel";
import { BookingPayment } from "./BookingPayment";
import { fmtDate } from "./ui";
import { appConfirm } from "@/components/ui/app-dialog";
import { DocEditor } from "./DocEditor";
import { TripPanel } from "./TripPanel";

export function BookingDetail({ id }: { id: string }) {
  const { data: booking } = useSuspenseQuery(bookingDetailOptions(id));
  const qc = useQueryClient();
  const navigate = useNavigate();
  const bookings = useBookings().data ?? [];
  const drivers = useChauffeurs().data ?? [];
  const vehicles = useVehicles().data ?? [];
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [quoting, setQuoting] = useState(false);
  const [tripOpen, setTripOpen] = useState(false);
  if (!booking) return <div className="space-y-5"><h1 className="text-2xl font-semibold">Booking unavailable</h1><p className="text-muted-foreground">This booking was removed or your account cannot access it.</p><Button asChild variant="outline"><Link to="/admin/bookings"><ArrowLeft />Back to bookings</Link></Button></div>;
  const known = new Set<string>(bookingFieldGroups.flatMap((group) => group.fields.map(([key]) => key)));
  const extra = Object.entries(savedBookingFields(booking)).filter(([key]) => !known.has(key) && !/captcha|token|secret|password/i.test(key));
  const refresh = async (patch: Partial<Booking>) => {
    qc.setQueryData(bookingDetailOptions(id).queryKey, { ...booking, ...patch });
    await qc.invalidateQueries({ queryKey: ["admin"] });
  };
  async function status(value: string) {
    setBusy(true); setError("");
    try {
      const { error: failure } = await supabase.from("bookings").update({ status: value }).eq("id", id);
      if (failure) throw failure;
      await refresh({ status: value });
    } catch { setError("The booking status could not be saved."); } finally { setBusy(false); }
  }
  async function remove() {
    if (!await appConfirm("Delete this booking?")) return;
    const { error: failure } = await supabase.from("bookings").delete().eq("id", id);
    if (failure) { setError("The booking could not be deleted."); return; }
    await qc.invalidateQueries({ queryKey: ["admin"] });
    await navigate({ to: "/admin/bookings" });
  }
  return <div className="mx-auto max-w-6xl space-y-8">
    <div className="flex flex-wrap items-center justify-between gap-3 print:hidden"><Button asChild variant="outline"><Link to="/admin/bookings"><ArrowLeft />Back to bookings</Link></Button><Button variant="outline" onClick={() => setTripOpen(v => !v)}><FileText />{tripOpen ? "Hide trip panel" : "Trip panel"}</Button><Button variant="outline" onClick={() => setQuoting(true)}><FileText />Prepare quotation</Button><Button variant="outline" onClick={() => window.print()}><Printer />Print booking</Button></div>
    <header className="flex flex-wrap items-start justify-between gap-5 border-b border-border pb-6"><div className="min-w-0"><p className="mb-2 text-base font-medium text-primary">Booking {booking.booking_number ?? id.slice(0, 8).toUpperCase()}</p><h1 className="break-words font-display text-3xl font-semibold">{booking.name}</h1><p className="mt-3 text-base text-muted-foreground">Received {fmtDate(booking.created_at)}</p></div><label className="space-y-2 text-base font-medium print:hidden"><span>Booking status</span><select className="admin-input" value={booking.status} disabled={busy} onChange={(event) => void status(event.target.value)}>{Array.from(new Set([booking.status, "new", "confirmed", "completed", "cancelled"])).map((value) => <option key={value}>{value}</option>)}</select></label></header>
    {error && <p role="alert" className="text-destructive">{error}</p>}
    {tripOpen && <div className="print:hidden"><TripPanel id={id} /></div>}
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]"><div className="min-w-0 space-y-8">
      {bookingFieldGroups.map((group) => <section key={group.title}><h2 className="mb-4 text-xl font-semibold">{group.title}</h2><dl className="grid gap-x-6 sm:grid-cols-2">{group.fields.map(([key, label]) => <div key={key} className="min-w-0 border-t border-border py-4"><dt className="mb-2 text-base text-muted-foreground">{label}</dt><dd className="whitespace-pre-wrap break-words text-base font-medium">{displayBookingValue(bookingFieldValue(booking, key))}</dd></div>)}</dl></section>)}
      {extra.length > 0 && <section><h2 className="mb-4 text-xl font-semibold">Other saved form details</h2><dl>{extra.map(([key, value]) => <div key={key} className="border-t border-border py-4"><dt className="text-muted-foreground">{key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/_/g, " ")}</dt><dd className="mt-2 whitespace-pre-wrap break-words">{displayBookingValue(value)}</dd></div>)}</dl></section>}
    {quoting && <DocEditor kind="quote" initialBookingId={id} onClose={() => setQuoting(false)} />}
    </div><aside className="min-w-0 space-y-8 border-t border-border pt-6 xl:border-l xl:border-t-0 xl:pl-8 xl:pt-0"><section><h2 className="mb-4 text-xl font-semibold">Booking overview</h2><dl className="space-y-4">{[["Current payment status", paymentStatusLabel(booking.payment_status)], ["Current payment method", booking.payment_method ? paymentMethodLabel(booking.payment_method) : "Not recorded"], ["Fare", booking.fare === null ? "Not set" : money(booking.fare)], ["Distance", booking.distance_km === null ? "Not recorded" : `${booking.distance_km} km`], ["Assigned chauffeur", drivers.find((d) => d.id === booking.chauffeur_id)?.name ?? "Not assigned"], ["Assigned vehicle", vehicles.find((v) => v.id === booking.vehicle_id)?.model ?? "Not assigned"]].map(([label, value]) => <div key={label}><dt className="text-muted-foreground">{label}</dt><dd className="mt-1 break-words font-medium">{value}</dd></div>)}</dl></section><section className="print:hidden"><h2 className="mb-4 text-xl font-semibold">Chauffeur & vehicle assignment</h2><AssignPanel booking={booking} drivers={drivers} vehicles={vehicles} bookings={bookings} onSaved={(patch) => void refresh(patch)} /></section><div className="print:hidden"><BookingPayment booking={booking} onDone={(patch) => void refresh(patch)} /></div><Button variant="destructive" className="print:hidden" onClick={remove}><Trash2 />Delete booking</Button></aside></div>
  </div>;
}