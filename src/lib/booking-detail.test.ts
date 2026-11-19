import { describe, expect, it } from "vitest";
import { bookingFieldValue, displayBookingValue } from "./booking-detail";
import type { Booking } from "./admin-data";

describe("Saved booking selections", () => {
  const booking: Booking = { booking_number: "YEC-100001", id: "booking-test", name: "Customer", email: "customer@example.test", created_at: "2026-11-14T00:00:00Z", status: "new", payment_status: "unpaid", captcha_token: null, chauffeur_id: null, distance_km: null, dropoff: null, fare: null, flight: null, journey: null, lead_id: null, luggage: null, notes: null, passengers: null, payment_method: null, phone: null, pickup: null, pickup_date: null, pickup_time: null, request_id: null, service: null, vehicle_id: null, vehicle: "Assigned sedan", details: { vehicle: "Luxury MPV", childSeats: 0, otherPassenger: false, stops: ["First stop", "Second stop"], returnDate: "2026-12-01", payment: "Business invoice" } };
  it("retains the originally requested vehicle separately from operational values", () => { expect(bookingFieldValue(booking, "vehicle")).toBe("Luxury MPV"); });
  it("keeps zero child seats and a false other-passenger selection", () => { expect(displayBookingValue(bookingFieldValue(booking, "childSeats"))).toBe("0"); expect(displayBookingValue(bookingFieldValue(booking, "otherPassenger"))).toBe("No"); });
  it("retains each stop and return date", () => { expect(displayBookingValue(bookingFieldValue(booking, "stops"))).toBe("First stop\nSecond stop"); expect(bookingFieldValue(booking, "returnDate")).toBe("2026-12-01"); });
  it("retains the payment preference originally selected on the form", () => { expect(bookingFieldValue(booking, "payment")).toBe("Business invoice"); });
  it("reads the preferred model and custom colour saved on a chat booking", () => { const saved = { ...booking, details: { vehicleModel: "BMW 5 Series", preferredColor: "Custom", customColor: "Silver", formSource: "chat" } }; expect(bookingFieldValue(saved, "vehicleModel")).toBe("BMW 5 Series"); expect(bookingFieldValue(saved, "customColor")).toBe("Silver"); expect(bookingFieldValue(saved, "formSource")).toBe("chat"); });
});