import { Button } from "@/components/ui/button";
import { CarFront, Check, AlertTriangle, Users, Briefcase } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { cap, type Booking, type Chauffeur, type Vehicle } from "@/lib/admin-data";
import { findClash, vehicleHolder, STATUS_DOT } from "@/lib/fleet";
import { appAlert, appConfirm, appPrompt } from "@/components/ui/app-dialog";
import { sendCustomerTripEmail } from "@/lib/trip.functions";

type Patch = { chauffeur_id?: string | null; vehicle_id?: string | null; status?: string };
const OFF = ["off duty", "on leave", "unavailable", "service", "out of service"];

/** Pick a chauffeur and car for one booking, with availability, clashes and who-has-which-car shown. */
export function AssignPanel({ booking, drivers, vehicles, bookings, onSaved }: { booking: Booking; drivers: Chauffeur[]; vehicles: Vehicle[]; bookings: Booking[]; onSaved: (p: Patch) => void }) {
  async function save(patch: Patch) {
    if (booking.status === "new" && (patch.chauffeur_id || patch.vehicle_id)) patch.status = "confirmed";
    const { error } = await supabase.from("bookings").update(patch).eq("id", booking.id);
    if (error) return void toast.error(error.message);
    toast.success("Assignment saved");
    onSaved(patch);
    try {
      const result = await sendCustomerTripEmail({ data: { id: booking.id, force: false } });
      if (result.message.includes("not sent")) toast.warning(result.message);
    } catch { toast.warning("Assignment saved, but the customer email could not be sent."); }
  }
  async function pickDriver(d: Chauffeur) {
    if (booking.chauffeur_id === d.id) return void save({ chauffeur_id: null });
    const c = findClash(booking, bookings, "chauffeur_id", d.id);
    if (c && !(await appConfirm(`${d.name} already has ${c.name}'s job at ${c.pickup_time} on ${c.pickup_date}. Assign anyway?`))) return;
    if (OFF.includes(d.status) && !(await appConfirm(`${d.name} is marked "${d.status}". Assign anyway?`))) return;
    const patch: Patch = { chauffeur_id: d.id };
    if (!booking.vehicle_id) {
      const car = vehicles.find((v) => v.default_chauffeur_id === d.id && !OFF.includes(v.status) && !findClash(booking, bookings, "vehicle_id", v.id));
      if (car) patch.vehicle_id = car.id;
    }
    void save(patch);
  }
  async function pickVehicle(v: Vehicle) {
    if (booking.vehicle_id === v.id) return void save({ vehicle_id: null });
    const c = findClash(booking, bookings, "vehicle_id", v.id);
    if (c && !(await appConfirm(`This car is already on ${c.name}'s job at ${c.pickup_time} on ${c.pickup_date}. Assign anyway?`))) return;
    if (OFF.includes(v.status) && !(await appConfirm(`This car is marked "${v.status}". Assign anyway?`))) return;
    const patch: Patch = { vehicle_id: v.id };
    if (!booking.chauffeur_id && v.default_chauffeur_id) patch.chauffeur_id = v.default_chauffeur_id;
    void save(patch);
  }
  const sortedDrivers = [...drivers].sort((a, b) => Number(OFF.includes(a.status)) - Number(OFF.includes(b.status)));
  const sortedCars = [...vehicles].sort((a, b) => Number(OFF.includes(a.status)) - Number(OFF.includes(b.status)));

  return (
    <div className="space-y-5">
      <div>
        <p className="admin-label mb-2">Assign chauffeur</p>
        {drivers.length === 0 ? <p className="text-xs text-muted-foreground/50">Add chauffeurs in Chauffeurs & Fleet first.</p> : (
          <div className="grid gap-2">{sortedDrivers.map((d) => {
            const sel = booking.chauffeur_id === d.id;
            const clash = findClash(booking, bookings, "chauffeur_id", d.id);
            const car = vehicles.find((v) => v.default_chauffeur_id === d.id);
            return (
              <Button variant="ghost" key={d.id} type="button" onClick={() => pickDriver(d)} className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-all duration-500 ${sel ? "border-primary bg-primary/10" : "border-primary/15 hover:border-primary/50"}`}>
                {d.photo_url ? <img src={d.photo_url} alt="" className="size-10 rounded-full object-cover" /> : <span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground font-display">{d.name.charAt(0)}</span>}
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-sm text-foreground"><span className={`size-2 rounded-full ${STATUS_DOT[d.status] ?? "bg-primary"}`} />{d.name}</p>
                  <p className="truncate text-xs text-muted-foreground/55">{cap(d.status)}{car ? ` · drives ${car.model}` : ""}</p>
                  {clash && <p className="flex items-center gap-1 text-[0.65rem] text-destructive"><AlertTriangle className="size-3" /> Busy: {clash.name} at {clash.pickup_time}</p>}
                </div>
                {sel && <Check className="size-5 text-primary" />}
              </Button>);
          })}</div>)}
      </div>
      <div>
        <p className="admin-label mb-2">Assign vehicle {booking.vehicle && <span className="normal-case tracking-normal text-muted-foreground/50">, customer asked for {booking.vehicle}</span>}</p>
        {vehicles.length === 0 ? <p className="text-xs text-muted-foreground/50">Add vehicles in Chauffeurs & Fleet first.</p> : (
          <div className="grid gap-2">{sortedCars.map((v) => {
            const sel = booking.vehicle_id === v.id;
            const clash = findClash(booking, bookings, "vehicle_id", v.id);
            const holder = vehicleHolder(v, drivers, bookings);
            const match = !!booking.vehicle && !!v.category && booking.vehicle.toLowerCase().includes(v.category.toLowerCase());
            return (
              <Button variant="ghost" key={v.id} type="button" onClick={() => pickVehicle(v)} className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-all duration-500 ${sel ? "border-primary bg-primary/10" : "border-primary/15 hover:border-primary/50"}`}>
                {v.image_url ? <img src={v.image_url} alt="" className="h-12 w-16 rounded-lg object-cover" /> : <span className="grid h-12 w-16 place-items-center rounded-lg bg-primary/10"><CarFront className="size-5 text-primary" /></span>}
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-sm text-foreground"><span className={`size-2 rounded-full ${STATUS_DOT[v.status] ?? "bg-primary"}`} />{v.model}{v.rego ? ` · ${v.rego}` : ""}{match && <span className="rounded-full bg-primary/15 px-2 text-[0.6rem] text-primary">Match</span>}</p>
                  <p className="flex flex-wrap gap-x-3 text-xs text-muted-foreground/55"><span>{cap(v.status)}</span><span className="flex items-center gap-1"><Users className="size-3" />{v.seats}</span><span className="flex items-center gap-1"><Briefcase className="size-3" />{v.luggage}</span>{holder && <span>With {holder.driver.name}{holder.onJob ? " (on job)" : ""}</span>}</p>
                  {clash && <p className="flex items-center gap-1 text-[0.65rem] text-destructive"><AlertTriangle className="size-3" /> Booked: {clash.name} at {clash.pickup_time}</p>}
                </div>
                {sel && <Check className="size-5 text-primary" />}
              </Button>);
          })}</div>)}
      </div>
    </div>
  );
}
