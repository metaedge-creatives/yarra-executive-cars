export const vehicleModels = {
  "Executive Sedan": ["Mercedes-Benz E-Class", "BMW 5 Series"],
  "Premium Sedan": ["Mercedes-Benz S-Class", "BMW 7 Series"],
  "Luxury SUV": ["Mercedes-Benz GLS", "BMW X7", "Range Rover"],
  "Luxury MPV": ["Mercedes-Benz V-Class"],
  "People Mover": ["Mercedes-Benz Sprinter"],
  "Prestige Saloon": ["Rolls-Royce Ghost", "Bentley Flying Spur"],
} as const;
export type VehicleCategory = keyof typeof vehicleModels;
export function needsBespokeQuote(category: string, model?: string) {
  return category === "Prestige Saloon" || model === "Range Rover";
}
export function isModelInCategory(category: VehicleCategory, model?: string) {
  return !model || (vehicleModels[category] as readonly string[]).includes(model);
}