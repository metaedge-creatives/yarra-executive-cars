// Owner-authorized Australian-market-informed estimates, AUD excluding GST.
// Benchmarks: auzziechauffeur.com.au/services/hourly-chauffeur/ (executive 95/h),
// prestige-rentals.com.au/new-south-wales/sydney-2/rolls-royce-ghost/ (800/h),
// lunaluxuryrentals.com.au/collections/chauffeur (Bentley 1000/h),
// royaltyentertainment.com.au/products/range-rover-sport (500/h).
// These are Yarra indicative tariffs, not claims of matching competitors' tax/package terms.
export const MARKET_HOURLY_RATE = 95;
export const PRESTIGE_HOURLY_RATES: Record<string, number> = {
  "Rolls-Royce Ghost": 800,
  "Rolls-Royce Phantom": 1200,
  "Rolls-Royce Cullinan": 1100,
  "Bentley Flying Spur": 1000,
  "Bentley Bentayga": 900,
  "Range Rover": 500,
  "Range Rover Sport": 450,
};
export function prestigeEstimate(model: string, minutes: number, hours?: number, isReturn = false, rateOverride?: number) {
  const rate = rateOverride && rateOverride > 0 ? rateOverride : PRESTIGE_HOURLY_RATES[model];
  if (!rate) throw new Error("Select a prestige model to calculate its estimate.");
  if (!Number.isFinite(minutes) || minutes < 0) throw new Error("Route duration is unavailable.");
  const billedHours = hours ?? Math.max(1, Math.ceil(minutes / 60));
  if (!Number.isInteger(billedHours) || billedHours < 1 || billedHours > 24) throw new Error("Choose 1 to 24 hours.");
  return rate * billedHours * (isReturn && hours === undefined ? 2 : 1);
}