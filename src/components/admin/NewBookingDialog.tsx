import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { createAdminBooking } from "@/lib/payments.functions";
import { vehicleModels, type VehicleCategory } from "@/lib/vehicle-preferences";

/** Team-created booking; payment (card link email or cash) is handled on the booking page that opens next. */
export function NewBookingDialog() {
  const create = useServerFn(createAdminBooking);
  const navigate = useNavigate(); const qc = useQueryClient();
  const [open, setOpen] = useState(false); const [busy, setBusy] = useState(false);
  const [vehicle, setVehicle] = useState<VehicleCategory>("Executive Sedan");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget); const g = (k: string) => String(f.get(k) ?? "").trim();
    const fare = Number(g("fare"));
    setBusy(true);
    try {
      const r = await create({ data: { name: g("name"), email: g("email"), phone: g("phone"), pickup: g("pickup"), dropoff: g("dropoff"), date: g("date"), time: g("time"), journey: g("journey") as "One way", vehicle, vehicleModel: g("vehicleModel"), passengers: Number(g("passengers") || 1), ...(fare > 0 ? { fare } : {}), notes: g("notes") } });
      await qc.invalidateQueries();
      toast.success("Booking created. Choose card link or cash below.");
      setOpen(false); void navigate({ to: "/admin/bookings/$id", params: { id: r.id } });
    } catch (err) { toast.error(err instanceof Error ? err.message : "Booking could not be created."); }
    finally { setBusy(false); }
  }
  return <Dialog open={open} onOpenChange={setOpen}>
    <Button onClick={() => setOpen(true)}><Plus />New booking</Button>
    <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
      <DialogHeader><DialogTitle className="text-2xl">Create a custom booking</DialogTitle><DialogDescription>After saving, send a card payment link by email or mark it as cash from the booking page.</DialogDescription></DialogHeader>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <label><span className="admin-label">Customer name</span><input name="name" required className="admin-input" /></label>
        <label><span className="admin-label">Email</span><input name="email" type="email" required className="admin-input" /></label>
        <label><span className="admin-label">Phone</span><input name="phone" className="admin-input" /></label>
        <label><span className="admin-label">Journey</span><select name="journey" className="admin-input"><option>One way</option><option>Return</option><option>Hourly</option></select></label>
        <label className="sm:col-span-2"><span className="admin-label">Pickup</span><input name="pickup" required minLength={3} className="admin-input" /></label>
        <label className="sm:col-span-2"><span className="admin-label">Destination</span><input name="dropoff" className="admin-input" /></label>
        <label><span className="admin-label">Date</span><input name="date" type="date" required className="admin-input" /></label>
        <label><span className="admin-label">Time</span><input name="time" type="time" required className="admin-input" /></label>
        <label><span className="admin-label">Vehicle class</span><select value={vehicle} onChange={e => setVehicle(e.target.value as VehicleCategory)} className="admin-input">{Object.keys(vehicleModels).map(v => <option key={v}>{v}</option>)}</select></label>
        <label><span className="admin-label">Model</span><select name="vehicleModel" className="admin-input"><option value="">Any in class</option>{vehicleModels[vehicle].map(m => <option key={m}>{m}</option>)}</select></label>
        <label><span className="admin-label">Passengers</span><input name="passengers" type="number" min={1} max={14} defaultValue={1} className="admin-input" /></label>
        <label><span className="admin-label">Agreed fare (AUD)</span><input name="fare" inputMode="decimal" placeholder="0.00" className="admin-input" /></label>
        <label className="sm:col-span-2"><span className="admin-label">Notes</span><textarea name="notes" rows={3} className="admin-input h-auto py-2" /></label>
        <Button type="submit" disabled={busy} className="sm:col-span-2">{busy ? "Creating..." : "Create booking"}</Button>
      </form>
    </DialogContent>
  </Dialog>;
}
