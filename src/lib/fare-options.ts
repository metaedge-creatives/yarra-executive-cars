import { calculateFare, type FareSettings } from "./fare-calculation";
import { prestigeEstimate } from "./market-rates";
import { needsBespokeQuote, vehicleModels, type VehicleCategory } from "./vehicle-preferences";

export type FareOption = { vehicle: VehicleCategory; models: string[]; fare: number; bespoke: boolean };

export function modelFare(rates: FareSettings, vehicle: VehicleCategory, model: string, distanceKm: number, minutes: number, isReturn: boolean, hours?: number) {
  const own = rates.model_hourly_rates?.[model];
  if (needsBespokeQuote(vehicle, model)) return prestigeEstimate(model, minutes, hours, isReturn, own);
  if (hours !== undefined && own && own > 0) {
    if (!Number.isInteger(hours) || hours < 1 || hours > 24) throw new Error("Choose 1 to 24 hours.");
    return Math.round(own * hours * 100) / 100;
  }
  return calculateFare(rates, distanceKm, vehicle, isReturn, hours)
}

/** One estimate per vehicle class, splitting models that carry a different tariff (Range Rover, prestige saloons). */
export function fareOptions(rates: FareSettings, distanceKm: number, minutes: number, isReturn: boolean, hours?: number): FareOption[] {
  const options: FareOption[] = [];
  for (const vehicle of Object.keys(vehicleModels) as VehicleCategory[]) {
    const groups = new Map<number, string[]>();
    for (const model of vehicleModels[vehicle]) {
      const fare = modelFare(rates, vehicle, model, distanceKm, minutes, isReturn, hours);
      groups.set(fare, [...(groups.get(fare) ?? []), model]);
    }
    for (const [fare, models] of groups) options.push({ vehicle, models, fare, bespoke: needsBespokeQuote(vehicle, models[0]) });
  }
  return options;
}
