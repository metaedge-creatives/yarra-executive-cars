export const BOOKING_FIELD_TAGS: Record<string, string> = {
  title: "Title", first_name: "First name", last_name: "Last name", mobile: "Mobile",
  passenger_name: "Passenger name", passenger_phone: "Passenger phone", passenger_email: "Passenger email", passenger_address: "Passenger address",
  journey_type: "Journey type", luggage: "Luggage", pickup_date: "Booking date", pickup_time: "Booking time", child_restraint: "Child restraint", payment_method: "Payment method",
  pickup_type: "Pick up from", pickup_airport: "Pick-up airport", pickup_address: "Pick-up address", flight_number: "Flight number", meeting_point: "Meeting point",
  dropoff_type: "Drop off at", dropoff_airport: "Drop-off airport", dropoff_address: "Drop-off address", return_pickup: "Return pick-up address", return_dropoff: "Return drop-off address",
  return_date: "Return date", return_time: "Return time", notes: "Special instructions", distance_km: "Estimated distance (km)", outbound_fare: "Outbound fare (AUD, excl. GST)", return_fare: "Return fare (AUD, excl. GST)",
};
export function bookingDetailTags(details: unknown): Record<string, string> {
  const entries = details && typeof details === "object" && !Array.isArray(details) ? Object.entries(details) : [];
  const values = Object.fromEntries(entries.filter((entry): entry is [string, string] => typeof entry[1] === "string"));
  return { ...Object.fromEntries(Object.entries(BOOKING_FIELD_TAGS).map(([tag, field]) => [tag, values[field] ?? "—"])), details: entries.filter(([, value]) => typeof value === "string").map(([label, value]) => `${label}: ${value}`).join("\n") || "—" };
}