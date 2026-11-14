import { describe, expect, it } from "vitest";
import { bookingSchema } from "../lib/booking-schema";
const trip = { journey: "One way", pickup: "Melbourne Airport", destination: "Park Hyatt Melbourne", pickupKind: "Airport", date: "2099-06-20", time: "10:00", returnDate: "", returnTime: "", hours: 2, stops: [], flight: "QF401", vehicle: "Premium Sedan", passengers: 3, luggage: 2, childSeats: 0, name: "Test Traveller", email: "traveller@example.com", phone: "+61 400 000 000", otherPassenger: false, passengerName: "", passengerPhone: "", payment: "Discuss with team", notes: "" };
describe("booking request validation", () => {
  it("accepts cash as a payment preference without taking payment", () => expect(bookingSchema.parse({ ...trip, payment: "Cash" }).payment).toBe("Cash"));
  it("accepts a complete future transfer", () => expect(bookingSchema.safeParse(trip).success).toBe(true));
  it("rejects a return before departure", () => expect(bookingSchema.safeParse({ ...trip, journey: "Return", returnDate: "2099-06-20", returnTime: "09:00" }).success).toBe(false));
  it("requires enough passenger space", () => {
    expect(bookingSchema.safeParse({ ...trip, passengers: 7 }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...trip, passengers: 7, vehicle: "Luxury MPV" }).success).toBe(true);
  });
  it("allows hourly hire without a destination", () => expect(bookingSchema.safeParse({ ...trip, journey: "Hourly", destination: "" }).success).toBe(true));
  it("requires passenger contact when booking for another person", () => expect(bookingSchema.safeParse({ ...trip, otherPassenger: true }).success).toBe(false));
  it("rejects past dates", () => expect(bookingSchema.safeParse({ ...trip, date: "2000-01-01" }).success).toBe(false));
});