import { z } from "zod";
import { MARKET_HOURLY_RATE } from "./market-rates";

export const fareSettingsSchema = z.object({
  min_fare: z.number().finite().positive("Set a minimum fare first."), min_km: z.number().finite().nonnegative(),
  per_km: z.number().finite().positive("Set the kilometre rate first."),
  tier_km: z.number().finite().nonnegative(), tier_per_km: z.number().finite().nonnegative(),
  extra_km: z.number().finite().nonnegative(), extra_per_km: z.number().finite().nonnegative(),
  return_multiplier: z.number().finite().positive(), premium_percent: z.number().finite().nonnegative(),
  suv_surcharge: z.number().finite().nonnegative(), mpv_percent: z.number().finite().nonnegative(),
  people_mover_multiplier: z.number().finite().positive(), hourly_rate: z.number().finite().nonnegative().default(0),
  custom_model_surcharge: z.number().finite().nonnegative().default(0),
  model_hourly_rates: z.record(z.string(), z.number().finite().nonnegative()).default({}),
}).superRefine((s, c) => {
  if (s.tier_km > 0 && (s.tier_km < s.min_km || s.tier_per_km <= 0)) c.addIssue({ code: "custom", path: ["tier_km"], message: "Second tier must follow included kilometres and have a positive rate." });
  if (s.extra_km > 0 && (s.tier_km <= 0 || s.extra_km <= Math.max(s.tier_km, s.min_km) || s.extra_per_km <= 0)) c.addIssue({ code: "custom", path: ["extra_km"], message: "Long-distance tier must follow the second tier and have a positive rate." });
});
export type FareSettings = z.input<typeof fareSettingsSchema>;
export function distanceFare(settings: FareSettings, distanceKm: number) {
  const s = fareSettingsSchema.parse(settings);
  if (!Number.isFinite(distanceKm) || distanceKm < 0) throw new Error("Enter a valid route distance.");
  const tier = s.tier_km > 0 ? s.tier_km : Infinity;
  const extra = s.extra_km > 0 ? s.extra_km : Infinity;
  return s.min_fare + Math.max(0, Math.min(distanceKm, tier) - s.min_km) * s.per_km
    + Math.max(0, Math.min(distanceKm, extra) - tier) * s.tier_per_km
    + Math.max(0, distanceKm - extra) * s.extra_per_km;
}
export function calculateFare(s: FareSettings, distanceKm: number, vehicle = "Executive Sedan", isReturn = false, hours?: number) {
  let base = distanceFare(s, distanceKm);
  if (hours !== undefined) {
    if (!Number.isInteger(hours) || hours < 1 || hours > 24) throw new Error("Choose 1 to 24 hours.");
    base = (s.hourly_rate || MARKET_HOURLY_RATE) * hours;
  }
  if (vehicle === "Premium Sedan") base *= 1 + s.premium_percent / 100;
  if (vehicle === "Luxury SUV") base += s.suv_surcharge;
  if (vehicle === "Luxury MPV") base *= 1 + s.mpv_percent / 100;
  if (vehicle === "People Mover") base *= s.people_mover_multiplier;
  return Math.round(base * (isReturn && hours === undefined ? s.return_multiplier : 1) * 100) / 100;
}