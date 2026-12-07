import type { Booking } from "./admin-data";
import type { Json } from "@/integrations/supabase/types";

export function savedBookingFields(booking: Booking): Record<string, Json | undefined> {
  return booking.details && typeof booking.details === "object" && !Array.isArray(booking.details) ? booking.details : {};
}
export function displayBookingValue(value: Json | undefined): string {
  if (value === null || value === undefined || value === "") return "Not provided";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.length ? value.map(displayBookingValue).join("\n") : "None";
  if (typeof value === "object") return Object.entries(value).map(([key, v]) => `${key}: ${displayBookingValue(v)}`).join("\n");
  return String(value);
}
export const bookingFieldGroups = [
  { title: "Customer & passenger", fields: [["name", "Customer name"], ["email", "Email address"], ["phone", "Phone number"], ["otherPassenger", "Booked for another passenger"], ["passengerName", "Travelling passenger"], ["passengerPhone", "Passenger phone"]] },
  { title: "Journey & schedule", fields: [["journey", "Journey type"], ["service", "Service"], ["pickupKind", "Pickup type"], ["pickup", "Pickup location"], ["destination", "Destination"], ["date", "Pickup date"], ["time", "Pickup time"], ["returnDate", "Return date"], ["returnTime", "Return time"], ["hours", "Hours selected"], ["stops", "Additional stops"], ["flight", "Flight number"]] },
  { title: "Vehicle & requirements", fields: [["vehicle", "Requested vehicle"], ["vehicleModel", "Preferred model"], ["customModel", "Any preferred model"], ["seatingCapacity", "Seating capacity"], ["babySeat", "Baby seat"], ["preferredColor", "Preferred colour"], ["customColor", "Custom colour"], ["passengers", "Passengers"], ["luggage", "Luggage"], ["childSeats", "Child seats"]] },
  { title: "Payment preference & notes", fields: [["requestType", "Request type"], ["estimatedFare", "Website fare estimate (AUD, excl. GST)"], ["distanceKm", "Measured route (km)"], ["payment", "Payment selected on form"], ["notes", "Customer notes"]] },
] as const;
export function bookingFieldValue(booking: Booking, key: string): Json | undefined {
  const saved = savedBookingFields(booking);
  if (Object.prototype.hasOwnProperty.call(saved, key)) return saved[key];
  const fallback: Record<string, Json> = { name: booking.name, email: booking.email, phone: booking.phone, journey: booking.journey, service: booking.service, pickup: booking.pickup, destination: booking.dropoff, date: booking.pickup_date, time: booking.pickup_time, flight: booking.flight, vehicle: booking.vehicle, passengers: booking.passengers, luggage: booking.luggage, notes: booking.notes };
  return fallback[key];
}