import type { Booking, Chauffeur, Vehicle } from "@/lib/admin-data";

export const ACTIVE = ["new", "confirmed"];
export const bookingStart = (b: Booking) => {
  if (!b.pickup_date) return null;
  const t = new Date(`${b.pickup_date}T${(b.pickup_time || "00:00").slice(0, 5)}`);
  return isNaN(t.getTime()) ? null : t.getTime();
};

/** Another active booking using the same chauffeur/vehicle within 2 hours of this one. */
export function findClash(b: Booking, all: Booking[], field: "chauffeur_id" | "vehicle_id", id: string) {
  const s = bookingStart(b);
  if (!s) return null;
  return all.find((o) => o.id !== b.id && ACTIVE.includes(o.status) && o[field] === id && Math.abs((bookingStart(o) ?? -1e15) - s) < 2 * 36e5) ?? null;
}

/** Who currently has this car: chauffeur on its nearest active job, else its regular chauffeur. */
export function vehicleHolder(v: Vehicle, drivers: Chauffeur[], bookings: Booking[]) {
  const job = bookings
    .filter((b) => b.vehicle_id === v.id && ACTIVE.includes(b.status) && b.chauffeur_id)
    .sort((a, b) => (bookingStart(a) ?? 0) - (bookingStart(b) ?? 0))[0];
  const d = drivers.find((x) => x.id === (job?.chauffeur_id ?? v.default_chauffeur_id));
  return d ? { driver: d, onJob: !!job } : null;
}

/** Car a chauffeur is driving: car on their nearest active job, else their regular car. */
export function driverCar(d: Chauffeur, vehicles: Vehicle[], bookings: Booking[]) {
  const job = bookings
    .filter((b) => b.chauffeur_id === d.id && ACTIVE.includes(b.status) && b.vehicle_id)
    .sort((a, b) => (bookingStart(a) ?? 0) - (bookingStart(b) ?? 0))[0];
  return vehicles.find((v) => v.id === (job?.vehicle_id ?? "")) ?? vehicles.find((v) => v.default_chauffeur_id === d.id) ?? null;
}

export function nextJob(field: "chauffeur_id" | "vehicle_id", id: string, bookings: Booking[]) {
  return bookings
    .filter((b) => b[field] === id && ACTIVE.includes(b.status))
    .map((b) => ({ b, s: bookingStart(b) ?? 0 }))
    .sort((a, b) => a.s - b.s)[0]?.b ?? null;
}

/** Shrinks an image file to a JPEG data URL (max 1200px) so it can be saved with the record. */
export function fileToDataUrl(file: File, max = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const r = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      const ctx = c.getContext("2d"); if (!ctx) return reject(new Error("Image processing unavailable")); ctx.drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL("image/jpeg", 0.82));
      URL.revokeObjectURL(img.src);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export const STATUS_DOT: Record<string, string> = {
  available: "bg-success", ready: "bg-success", "on job": "bg-primary", "in use": "bg-primary",
  "off duty": "bg-muted/40", "on leave": "bg-muted/40", service: "bg-destructive", "out of service": "bg-destructive",
};
