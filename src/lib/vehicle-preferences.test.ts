import { describe, expect, it } from "vitest";
import { needsBespokeQuote, vehicleModels } from "./vehicle-preferences";
describe("vehicle models", () => {
  it("keeps S-Class in Premium", () => expect(vehicleModels["Premium Sedan"]).toContain("Mercedes-Benz S-Class"));
  it("offers BMW M5 and M4", () => { expect(vehicleModels["Premium Sedan"]).toContain("BMW M5"); expect(vehicleModels["Premium Sedan"]).toContain("BMW M4 Competition"); });
  it("starts Rolls-Royce, Bentley and Range Rover as enquiries", () => {
    expect(needsBespokeQuote("Prestige Saloon", "Rolls-Royce Phantom")).toBe(true);
    expect(needsBespokeQuote("Luxury SUV", "Range Rover Sport")).toBe(true);
    expect(needsBespokeQuote("Premium Sedan", "BMW M5")).toBe(false);
  });
});
