import { describe, expect, it } from "vitest";
import { MARKET_HOURLY_RATE, prestigeEstimate } from "./market-rates";
import { isModelInCategory } from "./vehicle-preferences";
describe("Market-based chauffeur estimates",()=>{
  it("uses the selected executive market benchmark",()=>expect(MARKET_HOURLY_RATE).toBe(95));
  it("calculates Rolls-Royce hourly separately",()=>expect(prestigeEstimate("Rolls-Royce Ghost",0,2)).toBe(1600));
  it("calculates Bentley hourly separately",()=>expect(prestigeEstimate("Bentley Flying Spur",0,2)).toBe(2000));
  it("calculates Range Rover hourly separately",()=>expect(prestigeEstimate("Range Rover",0,2)).toBe(1000));
  it("bills prestige transfers by rounded driving hours",()=>expect(prestigeEstimate("Rolls-Royce Ghost",61)).toBe(1600));
  it("rejects models in the wrong class",()=>expect(isModelInCategory("Executive Sedan","Rolls-Royce Ghost")).toBe(false));
});