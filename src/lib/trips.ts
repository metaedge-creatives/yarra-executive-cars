import { z } from "zod";
export const TRIP_LABELS = {
  unassigned: "Awaiting chauffeur",
  assigned: "Chauffeur assigned",
  on_the_way: "On The Way",
  arrived: "In Position",
  on_board: "Customer In Car",
  completed: "Dropped Off",
  no_show: "Customer no-show",
} as const;
export type TripStatus = keyof typeof TRIP_LABELS;
export const PROGRESS = ["on_the_way", "arrived", "on_board", "completed"] as const;
export const tripToken = z.object({ token: z.string().uuid() });
export const progressInput = tripToken
  .extend({
    status: z.enum(PROGRESS).or(z.literal("no_show")),
    note: z.string().trim().max(500).default(""),
    waiting: z.number().int().min(0).max(600).nullable().default(null),
  })
  .refine((d) => d.status !== "no_show" || d.note.length >= 3, {
    message: "Explain the no-show in at least three characters.",
    path: ["note"],
  });
export const earningInput = z
  .number()
  .min(0)
  .max(100000)
  .refine(
    (n) => Math.abs(n * 100 - Math.round(n * 100)) < 0.000001,
    "Use at most two decimal places.",
  )
  .nullable();
export const accountInput = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
});
export function canProgress(current: string, next: string, cancelled = false, assigned = true) {
  if (cancelled || !assigned || ["completed", "no_show"].includes(current)) return false;
  if (next === "no_show") return ["assigned", "on_the_way", "arrived"].includes(current);
  const ranks = ["unassigned", "assigned", ...PROGRESS];
  return (
    ranks.includes(current) &&
    PROGRESS.includes(next as (typeof PROGRESS)[number]) &&
    ranks.indexOf(next) > ranks.indexOf(current)
  );
}
export function locationEligible(status: string, cancelled = false) {
  return !cancelled && ["on_the_way", "arrived", "on_board"].includes(status);
}
export function availabilityHeld(status: string) {
  return ["unavailable", "on leave", "out of service"].includes(status);
}
export function earningsSummary(
  trips: { status: string; cancelled: boolean; earning?: number | null }[],
) {
  const entered = trips.filter(
    (t) =>
      t.status === "completed" && !t.cancelled && t.earning !== null && t.earning !== undefined,
  );
  return entered.length ? entered.reduce((n, t) => n + (t.earning ?? 0), 0) : null;
}
export function tripTime(value: string) {
  return new Date(value).toLocaleString("en-AU", {
    timeZone: "Australia/Melbourne",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });
}
export function tripUrl(token: string) {
  return `https://yarraexecutivecars.com/trip/${encodeURIComponent(token)}`;
}
export type TripView = {
  token: string;
  access: "driver" | "customer" | "office";
  bookingId: string;
  reference: string;
  status: TripStatus;
  cancelled: boolean;
  name: string;
  phone: string | null;
  email?: string;
  pickup: string | null;
  destination: string | null;
  date: string | null;
  time: string | null;
  passengers: string | null;
  luggage: string | null;
  flight: string | null;
  notes: string | null;
  requirements: Record<string, string>;
  chauffeur: { name: string; phone: string | null } | null;
  vehicle: { model: string; rego: string | null; colour: string | null } | null;
  earning?: number;
  location: { lat: number; lng: number; accuracy: number | null; at: string | null } | null;
  events: {
    id: string;
    status: string;
    actor: string;
    note: string;
    waiting_minutes: number | null;
    created_at: string;
  }[];
  hasAccount: boolean;
};
/** Keep office-entered amounts structurally absent from customer payloads. */
export function earningProjection(
  access: TripView["access"],
  amount: number | null,
): { earning?: number } {
  return access !== "customer" && amount !== null ? { earning: amount } : {};
}
