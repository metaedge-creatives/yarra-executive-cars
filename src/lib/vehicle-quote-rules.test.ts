import { expect, it } from "vitest";
import { bookingSchema } from "./booking-schema";
import { fareOptions, modelFare } from "./fare-options";
import { BABY_SEAT_OPTIONS, PEOPLE_MOVER_SEATING, PEOPLE_MOVER_SEATING_OPTIONS, needsManualQuote, vehicleModels } from "./vehicle-preferences";

const rates = { min_fare: 95, min_km: 23, per_km: 3.5, tier_km: 35, tier_per_km: 2.5, extra_km: 0, extra_per_km: 0, return_multiplier: 2, premium_percent: 60, suv_surcharge: 25, mpv_percent: 50, people_mover_multiplier: 2, hourly_rate: 0 };
const request = { journey: "Hourly", pickup: "Airport terminal", destination: "", pickupKind: "Address", date: "2099-01-01", time: "12:00", returnDate: "", returnTime: "", hours: 2, stops: [], flight: "", vehicle: "Executive Sedan", passengers: 1, luggage: 0, childSeats: 0, name: "Test traveller", email: "traveller@example.test", phone: "+61400000000", otherPassenger: false, passengerName: "", passengerPhone: "", payment: "Card", notes: "" };

it("offers only the five approved Luxury SUV reference models", () =>
  expect([...vehicleModels["Luxury SUV"]]).toEqual(["Mercedes-Benz G-Wagon (G-Class)", "Mercedes-Benz GLS", "Mercedes-Benz GLE", "BMW X7", "Audi Q7"]));
it("offers 12, 14, 15 and 16 seat values with Sprinter labels on 15 and 16", () => {
  expect([...PEOPLE_MOVER_SEATING]).toEqual(["12 Seater", "14 Seater", "15 Seater", "16 Seater"]);
  expect(PEOPLE_MOVER_SEATING_OPTIONS.map(option => option.label)).toEqual(["12 Seater", "14 Seater", "Sprinter 15 Seater", "Sprinter 16 Seater"]);
});
it("offers front-facing, rear-facing and booster baby seats", () =>
  expect([...BABY_SEAT_OPTIONS]).toEqual(["Front-facing", "Rear-facing", "Booster seat"]));
it("lists no Ferrari, BMW X5 or Range Rover in any vehicle category", () =>
  expect(Object.values(vehicleModels).flat().some(model => /ferrari|bmw x5|range rover/i.test(model))).toBe(false));

it("never prices a People Mover automatically", () => {
  expect(needsManualQuote("People Mover")).toBe(true);
  const option = fareOptions(rates, 30, 30, false).find(o => o.vehicle === "People Mover");
  expect(option?.fare).toBeNull();
  expect(option?.quoteRequired).toBe(true);
  expect(() => modelFare(rates, "People Mover", "Mercedes-Benz Sprinter", 30, 30, false)).toThrow();
});
it("requires a manual quote for every typed custom model", () => {
  expect(needsManualQuote("Executive Sedan", "Tesla Model S")).toBe(true);
  expect(needsManualQuote("Premium Sedan", "Bentley Flying Spur")).toBe(true);
  expect(needsManualQuote("Luxury SUV", "Mercedes-Benz GLE")).toBe(true);
  expect(needsManualQuote("Executive Sedan", " ")).toBe(false);
});
it("requires a seating capacity for a People Mover booking", () => {
  expect(bookingSchema.safeParse({ ...request, vehicle: "People Mover", passengers: 10 }).success).toBe(false);
  expect(bookingSchema.safeParse({ ...request, vehicle: "People Mover", passengers: 10, seatingCapacity: "12 Seater" }).success).toBe(true);
});
it("rejects more passengers than the chosen seating capacity", () =>
  expect(bookingSchema.safeParse({ ...request, vehicle: "People Mover", passengers: 13, seatingCapacity: "12 Seater" }).success).toBe(false));
it("rejects automatic fares on People Mover and custom-model bookings", () => {
  expect(bookingSchema.safeParse({ ...request, vehicle: "People Mover", seatingCapacity: "16 Seater", estimatedFare: 190 }).success).toBe(false);
  expect(bookingSchema.safeParse({ ...request, customModel: "Tesla Model S", estimatedFare: 190 }).success).toBe(false);
});
it("keeps the custom model and baby seat with the booking, both optional", () => {
  expect(bookingSchema.safeParse(request).success).toBe(true);
  const saved = bookingSchema.parse({ ...request, customModel: "Tesla Model S", babySeat: "Rear-facing" });
  expect(saved.customModel).toBe("Tesla Model S");
  expect(saved.babySeat).toBe("Rear-facing");
});
it("rejects a baby seat choice outside the three offered", () =>
  expect(bookingSchema.safeParse({ ...request, babySeat: "Roof Seat" }).success).toBe(false));
