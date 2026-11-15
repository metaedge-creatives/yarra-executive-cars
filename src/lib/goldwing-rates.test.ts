import { describe, expect, it } from "vitest";
import { GOLDWING_RATES } from "./goldwing-rates";
import { calculateFare, distanceFare } from "./fare-calculation";

describe("Owner-approved Goldwing source rates", () => {
  it("includes 23 kilometres in the $95 minimum", () => expect(distanceFare(GOLDWING_RATES, 23)).toBe(95));
  it("charges $3.50 per kilometre from 23 to 35 km", () => expect(distanceFare(GOLDWING_RATES, 35)).toBe(137));
  it("charges $2.50 per kilometre after 35 km", () => expect(distanceFare(GOLDWING_RATES, 45)).toBe(162));
  it("adds 60 percent for Premium Sedan", () => expect(calculateFare(GOLDWING_RATES, 23, "Premium Sedan")).toBe(152));
  it("adds $25 for Luxury SUV", () => expect(calculateFare(GOLDWING_RATES, 23, "Luxury SUV")).toBe(120));
  it("adds 50 percent for Luxury MPV", () => expect(calculateFare(GOLDWING_RATES, 23, "Luxury MPV")).toBe(142.5));
  it("doubles People Mover fares", () => expect(calculateFare(GOLDWING_RATES, 23, "People Mover")).toBe(190));
  it("doubles return journeys", () => expect(calculateFare(GOLDWING_RATES, 23, "Executive Sedan", true)).toBe(190));
  it("does not invent an hourly tariff absent from the source", () => expect(() => calculateFare(GOLDWING_RATES, 0, "Executive Sedan", false, 2)).toThrow("approved hourly rate"));
});