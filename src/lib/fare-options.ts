import { calculateFare, type FareSettings } from "./fare-calculation";
import { prestigeEstimate } from "./market-rates";
import { needsBespokeQuote, needsManualQuote, vehicleModels, type VehicleCategory } from "./vehicle-preferences";

export type FareOption = { vehicle: VehicleCategory; models: string[]; fare: number | null; bespoke: boolean; quoteRequired: boolean };

export function modelFare(rates: FareSettings, vehicle: VehicleCategory, model: string, distanceKm: number, minutes: number, isReturn: boolean, hours?: number) {
  if (needsManualQuote(vehicle)) throw new Error("People Mover bookings require a manual quotation based on seating capacity.");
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
    if (needsManualQuote(vehicle)) {
      options.push({ vehicle, models: [...vehicleModels[vehicle]], fare: null, bespoke: false, quoteRequired: true });
      continue;
    }
    const groups = new Map<number, string[]>();
    for (const model of vehicleModels[vehicle]) {
      const fare = modelFare(rates, vehicle, model, distanceKm, minutes, isReturn, hours);
      groups.set(fare, [...(groups.get(fare) ?? []), model]);
    }
    for (const [fare, models] of groups) options.push({ vehicle, models, fare, bespoke: needsBespokeQuote(vehicle, models[0]), quoteRequired: false });
  }
  return options;
}
