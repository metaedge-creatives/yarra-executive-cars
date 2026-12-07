import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { chatBook } from "@/lib/chat.functions";
import { BABY_SEAT_OPTIONS, PEOPLE_MOVER_SEATING, vehicleModels } from "@/lib/vehicle-preferences";
import { vehicleOptions, type BookingInput } from "@/lib/booking-schema";
import { BOOKING_PAYMENT_CHOICES } from "@/lib/payment-methods";
import { Button } from "@/components/ui/button";
import { PlaceInput } from "./PlaceInput";

const control = "mt-1 min-h-11 w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-base";
export function ChatBooking({ auth, onDone, onCancel }: { auth: { id: string; token: string }; onDone: (notice?: string) => void; onCancel: () => void }) {
  const send = useServerFn(chatBook);
  const [vehicle, setVehicle] = useState<BookingInput["vehicle"]>("Executive Sedan");
  const [journey, setJourney] = useState("One way");
  const [pickup, setPickup] = useState(""); const [destination, setDestination] = useState("");
  const [color, setColor] = useState("No preference");
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (busy) return;
    const f = new FormData(e.currentTarget); const value = (key: string) => String(f.get(key) ?? "");
    setBusy(true); setError("");
    if (f.get("confirmed") !== "on") { setBusy(false); setError("Confirm your actual travel addresses before sending."); return; }
    try { const result = await send({ data: { ...auth, addressesConfirmed: true, booking: { journey, pickup, destination, pickupKind: "Address", date: value("date"), time: value("time"), returnDate: "", returnTime: "", hours: Number(value("hours") || 2), stops: [], flight: "", vehicle, vehicleModel: value("model"), customModel: value("customModel"), seatingCapacity: value("seatingCapacity"), babySeat: value("babySeat"), preferredColor: color, customColor: value("customColor"), passengers: Number(value("passengers")), luggage: Number(value("luggage")), childSeats: 0, otherPassenger: false, passengerName: "", passengerPhone: "", payment: value("payment"), notes: value("notes") } } }); onDone("chatNoticeError" in result ? result.chatNoticeError : undefined); }
    catch (err) { setError(err instanceof Error ? err.message : "Please check your journey details."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="space-y-4 p-4">
    <h2 className="text-xl font-medium">Book a journey</h2>
    <label className="block">Journey<select value={journey} onChange={e => setJourney(e.target.value)} className={control}><option>One way</option><option>Hourly</option></select></label>
    <label className="block">Pick-up address<PlaceInput value={pickup} onValueChange={setPickup} required className={control} /></label>
    {journey !== "Hourly" ? <label className="block">Destination<PlaceInput value={destination} onValueChange={setDestination} required className={control} /></label> : <label className="block">Hours<input name="hours" type="number" min={1} max={24} defaultValue={2} required className={control} /></label>}
    <div className="grid grid-cols-2 gap-3"><label className="min-w-0">Date<input name="date" type="date" required className={control} /></label><label className="min-w-0">Time<input name="time" type="time" required className={control} /></label></div>
    <label className="block">Vehicle class<select value={vehicle} onChange={e => setVehicle(e.target.value as BookingInput["vehicle"])} className={control}>{vehicleOptions.map(v => <option key={v}>{v}</option>)}</select></label>
    {vehicle === "People Mover" && <label className="block">Seating capacity<select name="seatingCapacity" required className={control}><option value="">Choose seating</option>{PEOPLE_MOVER_SEATING.map(option => <option key={option}>{option}</option>)}</select><span className="mt-1 block text-sm text-muted-foreground">Quote Required. Our team will confirm the fare for this capacity.</span></label>}
    {vehicle !== "Executive Sedan" && <label className="block">Preferred model<select key={vehicle} name="model" className={control}><option value="">Any available model</option>{vehicleModels[vehicle].map(m => <option key={m}>{m}</option>)}</select></label>}
    <label className="block">Any Preferred Model (Optional)<input name="customModel" maxLength={100} placeholder="Enter another preferred model" className={control} /></label>
    <label className="block">Baby Seat (Optional)<select name="babySeat" className={control}><option value="">No baby seat requested</option>{BABY_SEAT_OPTIONS.map(option => <option key={option}>{option}</option>)}</select></label>
    <p className="text-sm text-muted-foreground">Specific model requests may have an additional charge and require a quotation.</p>
    <label className="block">Preferred colour<select value={color} onChange={e => setColor(e.target.value)} className={control}>{["No preference", "Black", "White", "Custom"].map(c => <option key={c}>{c}</option>)}</select></label>
    {color === "Custom" && <label className="block">Custom colour<input name="customColor" required maxLength={60} className={control} /></label>}
    <div className="grid grid-cols-2 gap-3"><label>Passengers<input name="passengers" type="number" min={1} max={vehicle === "People Mover" ? 16 : 7} defaultValue={1} required className={control} /></label><label>Luggage<input name="luggage" type="number" min={0} max={10} defaultValue={0} required className={control} /></label></div>
    <label className="block">Payment preference<select name="payment" className={control}>{BOOKING_PAYMENT_CHOICES.map(p => <option key={p}>{p}</option>)}</select></label>
    <label className="block">Notes<textarea name="notes" maxLength={2000} className={control} /></label>
    <label className="flex items-start gap-2 text-sm"><input name="confirmed" type="checkbox" required className="mt-1 accent-primary" />These are my actual travel addresses. Model, colour and fare require team confirmation.</label>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <Button type="submit" disabled={busy} className="w-full">{busy ? "Sending..." : vehicle === "People Mover" ? "Send quote request" : "Send booking request"}</Button><Button type="button" variant="ghost" className="w-full" onClick={onCancel}>Back to chat</Button>
  </form>;
}
