import { describe, expect, it } from "vitest";
import { fareOptions, modelFare } from "./fare-options";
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
  it("prices the retained SUVs with saved category rates", () => {
    const suvs = fareOptions(rates, 30, 30, false).filter(o => o.vehicle === "Luxury SUV");
    expect(suvs.find(o => o.models.includes("BMW X7"))?.fare).toBe(calculateFare(rates, 30, "Luxury SUV"));
    expect(suvs.flatMap(o => o.models)).not.toContain("Range Rover");
    expect(suvs.flatMap(o => o.models)).not.toContain("BMW X5");
  });
  it("prices Rolls-Royce and Bentley for two hourly hours", () => {
    const prestige = fareOptions(rates, 0, 0, false, 2).filter(o => o.vehicle === "Prestige Saloon");
    const fareOf = (m: string) => prestige.find(o => o.models.includes(m))?.fare;
    expect(fareOf("Rolls-Royce Ghost")).toBe(1600);
    expect(fareOf("Rolls-Royce Phantom")).toBe(2400);
  });
});

describe("per-car hourly rates", () => {
  it("uses a car's own hourly rate when the owner sets one", async () => {
    const { GOLDWING_RATES } = await import("./goldwing-rates");
    const rates = { ...GOLDWING_RATES, model_hourly_rates: { "BMW 5 Series": 120 } };
    expect(modelFare(rates, "Executive Sedan", "BMW 5 Series", 0, 0, false, 3)).toBe(360);
    expect(modelFare(rates, "Executive Sedan", "Mercedes-Benz E-Class", 0, 0, false, 3)).toBe(285);
  });
  it("lets the owner override a prestige hourly tariff", async () => {
    const { GOLDWING_RATES } = await import("./goldwing-rates");
    expect(modelFare({ ...GOLDWING_RATES, model_hourly_rates: { "Rolls-Royce Ghost": 900 } }, "Prestige Saloon", "Rolls-Royce Ghost", 0, 0, false, 2)).toBe(1800);
  });
});
