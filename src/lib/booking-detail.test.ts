import { describe, expect, it } from "vitest";
import { bookingFieldValue, displayBookingValue } from "./booking-detail";
import type { Booking } from "./admin-data";

describe("Saved booking selections", () => {
  const booking = { name: "Customer", vehicle: "Assigned sedan", details: { vehicle: "Luxury MPV", childSeats: 0, otherPassenger: false, stops: ["First stop", "Second stop"], returnDate: "2026-12-01", payment: "Business invoice" } } as Booking;
  it("retains the originally requested vehicle separately from operational values", () => { expect(bookingFieldValue(booking, "vehicle")).toBe("Luxury MPV"); });
  it("keeps zero child seats and a false other-passenger selection", () => { expect(displayBookingValue(bookingFieldValue(booking, "childSeats"))).toBe("0"); expect(displayBookingValue(bookingFieldValue(booking, "otherPassenger"))).toBe("No"); });
  it("retains each stop and return date", () => { expect(displayBookingValue(bookingFieldValue(booking, "stops"))).toBe("First stop\nSecond stop"); expect(bookingFieldValue(booking, "returnDate")).toBe("2026-12-01"); });
  it("retains the payment preference originally selected on the form", () => { expect(bookingFieldValue(booking, "payment")).toBe("Business invoice"); });
});