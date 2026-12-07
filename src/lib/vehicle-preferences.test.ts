import { describe, expect, it } from "vitest";
import { needsBespokeQuote, vehicleModels } from "./vehicle-preferences";
describe("vehicle models", () => {
  it("keeps S-Class in Premium", () => expect(vehicleModels["Premium Sedan"]).toContain("Mercedes-Benz S-Class"));
  it("offers the BMW 7 Series in Premium", () => expect(vehicleModels["Premium Sedan"]).toContain("BMW 7 Series"));
  it("starts Rolls-Royce as an enquiry without restoring Range Rover", () => {
    expect(needsBespokeQuote("Prestige Saloon", "Rolls-Royce Phantom")).toBe(true);
    expect(needsBespokeQuote("Luxury SUV", "Range Rover")).toBe(false);
    expect(needsBespokeQuote("Premium Sedan", "Mercedes-Benz S-Class")).toBe(false);
  });
});
