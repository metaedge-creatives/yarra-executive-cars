import type { FareSettings } from "./fare-calculation";

// Source defaults explicitly approved by the owner. No hourly tariff was supplied.
export const GOLDWING_RATES: FareSettings = {
  min_fare: 95, min_km: 23, per_km: 3.5, tier_km: 35, tier_per_km: 2.5,
  extra_km: 0, extra_per_km: 0, return_multiplier: 2,
  premium_percent: 60, suv_surcharge: 25, mpv_percent: 50,
  people_mover_multiplier: 2, hourly_rate: 0, model_hourly_rates: {},
};