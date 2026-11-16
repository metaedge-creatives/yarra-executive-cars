import { describe, expect, it } from "vitest";
import { fareOptions } from "./fare-options";
import { calculateFare } from "./fare-calculation";

const rates = { min_fare: 95, min_km: 23, per_km: 3.5, tier_km: 35, tier_per_km: 2.5, extra_km: 0, extra_per_km: 0, return_multiplier: 2, premium_percent: 60, suv_surcharge: 25, mpv_percent: 50, people_mover_multiplier: 2, hourly_rate: 0 };

describe("fare options for every vehicle", () => {
  it("covers all six vehicle classes", () => {
    const vehicles = new Set(fareOptions(rates, 30, 30, false).map(o => o.vehicle));
    expect(vehicles.size).toBe(6);
  });
  it("prices executive sedans with the saved distance rates", () => {
    const exec = fareOptions(rates, 30, 30, false).find(o => o.vehicle === "Executive Sedan");
    expect(exec?.fare).toBe(calculateFare(rates, 30, "Executive Sedan"));
    expect(exec?.models).toContain("BMW 5 Series");
  });
  it("lists Range Rover separately from other SUVs", () => {
    const suvs = fareOptions(rates, 30, 30, false).filter(o => o.vehicle === "Luxury SUV");
    expect(suvs.find(o => o.models.includes("Range Rover"))?.fare).toBe(500);
    expect(suvs.find(o => o.models.includes("BMW X7"))?.fare).toBe(calculateFare(rates, 30, "Luxury SUV"));
  });
  it("prices Rolls-Royce and Bentley for two hourly hours", () => {
    const prestige = fareOptions(rates, 0, 0, false, 2).filter(o => o.vehicle === "Prestige Saloon");
    const fareOf = (m: string) => prestige.find(o => o.models.includes(m))?.fare;
    expect(fareOf("Rolls-Royce Ghost")).toBe(1600);
    expect(fareOf("Bentley Flying Spur")).toBe(2000);
  });
});
