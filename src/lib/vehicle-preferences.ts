import { PRESTIGE_HOURLY_RATES } from "./market-rates";

export const vehicleModels = {
  "Executive Sedan": ["Mercedes-Benz E-Class", "BMW 5 Series", "Audi A6", "Lexus ES", "Genesis G80"],
  "Premium Sedan": ["Mercedes-Benz S-Class", "Mercedes-Maybach S-Class", "BMW 7 Series", "BMW i7", "BMW M5", "BMW M4 Competition", "Audi A8", "Porsche Panamera"],
  "Luxury SUV": ["Mercedes-Benz GLS", "Mercedes-Benz GLE", "Mercedes-AMG G 63", "BMW X5", "BMW X7", "Audi Q7", "Porsche Cayenne", "Range Rover", "Range Rover Sport"],
  "Luxury MPV": ["Mercedes-Benz V-Class", "Lexus LM", "Toyota Granvia", "Volkswagen Multivan", "Kia Carnival", "Hyundai Staria"],
  "People Mover": ["Mercedes-Benz Sprinter"],
  "Prestige Saloon": ["Rolls-Royce Ghost", "Rolls-Royce Phantom", "Rolls-Royce Cullinan", "Bentley Flying Spur", "Bentley Bentayga"],
} as const;
export type VehicleCategory = keyof typeof vehicleModels;
/** Rolls-Royce, Bentley and Range Rover use model tariffs and start as an enquiry confirmed by the team. */
export function needsBespokeQuote(category: string, model?: string) {
  return category === "Prestige Saloon" || (!!model && model in PRESTIGE_HOURLY_RATES);
}
export function isModelInCategory(category: VehicleCategory, model?: string) {
  return !model || (vehicleModels[category] as readonly string[]).includes(model);
}
