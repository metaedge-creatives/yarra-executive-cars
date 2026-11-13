import { z } from 'zod';

export const pricingVehiclePreferences = ['Premium Sedan', 'Executive Sedan', 'Luxury SUV', 'Luxury MPV', 'People Mover'] as const;
export const journeyDetailsSchema = z.object({
  mode: z.enum(['Point-to-point', 'Hourly hire']),
  journey: z.enum(['One way journey', 'Return journey']),
  pickup: z.string().max(500),
  destination: z.string().max(500),
  vehicle: z.enum(pricingVehiclePreferences),
  hours: z.coerce.number().int().min(1).max(24),
});
export type JourneyDetails = z.infer<typeof journeyDetailsSchema>;
export const JOURNEY_DETAILS_KEY = 'yarra-journey-details';