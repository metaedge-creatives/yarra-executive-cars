import { PRESTIGE_HOURLY_RATES } from "./market-rates";

export const PEOPLE_MOVER_SEATING = ["12 Seater", "14 Seater", "15 Seater", "16 Seater"] as const;
export const PEOPLE_MOVER_SEATING_OPTIONS = [
  { value: "12 Seater", label: "12 Seater" },
  { value: "14 Seater", label: "14 Seater" },
  { value: "15 Seater", label: "Sprinter 15 Seater" },
  { value: "16 Seater", label: "Sprinter 16 Seater" },
] as const;
export const BABY_SEAT_OPTIONS = ["Front-facing", "Rear-facing", "Booster seat"] as const;

export const vehicleModels = {
  "Executive Sedan": ["Mercedes-Benz E-Class", "BMW 5 Series", "Audi A6", "Lexus ES", "Genesis G80"],
  "Premium Sedan": ["Mercedes-Benz S-Class", "Mercedes-Maybach S-Class", "BMW 7 Series", "BMW i7", "Audi A8", "Porsche Panamera"],
  "Luxury SUV": ["Mercedes-Benz G-Wagon (G-Class)", "Mercedes-Benz GLS", "Mercedes-Benz GLE", "BMW X7", "Audi Q7"],
  "Luxury MPV": ["Mercedes-Benz V-Class", "Kia Carnival", "Hyundai Staria"],
  "People Mover": ["Mercedes-Benz Sprinter"],
  "Prestige Saloon": ["Rolls-Royce Ghost", "Rolls-Royce Phantom"],
} as const;
export type VehicleCategory = keyof typeof vehicleModels;
/** Prestige saloons use their own tariffs and start as an enquiry confirmed by the team. */
export function needsBespokeQuote(category: string, model?: string) {
  return category === "Prestige Saloon" || (!!model && model in PRESTIGE_HOURLY_RATES);
}
/** People Movers and every typed special-model request are priced privately by the team. */
export function needsManualQuote(category: string, customModel?: string) {
  return category === "People Mover" || !!customModel?.trim();
}
export function isModelInCategory(category: VehicleCategory, model?: string) {
  return !model || (vehicleModels[category] as readonly string[]).includes(model);
}
