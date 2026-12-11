import { TRIP_LABELS } from "./trips";
export function tripEmailEvent(status: string) {
  if (status === "completed") return "booking_completed";
  return ["assigned", "on_the_way", "arrived", "on_board", "no_show"].includes(status) ? "trip_update" : null;
}
export function tripEmailStatus(status: string) {
  return TRIP_LABELS[status as keyof typeof TRIP_LABELS] ?? "Journey update";
}