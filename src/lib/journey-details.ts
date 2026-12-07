import { z } from 'zod';
import { BABY_SEAT_OPTIONS, PEOPLE_MOVER_SEATING, vehicleModels } from './vehicle-preferences';

export const pricingVehiclePreferences = ['Premium Sedan', 'Executive Sedan', 'Luxury SUV', 'Luxury MPV', 'People Mover', 'Prestige Saloon'] as const;
export const journeyDetailsSchema = z.object({
  mode: z.enum(['Point-to-point', 'Hourly hire']),
  journey: z.enum(['One way journey', 'Return journey']),
  pickup: z.string().trim().min(1, 'Enter your pickup address.').max(500),
  destination: z.string().trim().max(500),
  vehicle: z.enum(pricingVehiclePreferences),
  vehicleModel: z.string().max(100).optional(),
  customModel: z.string().max(100).optional(),
  seatingCapacity: z.union([z.enum(PEOPLE_MOVER_SEATING), z.literal('')]).optional(),
  babySeat: z.union([z.enum(BABY_SEAT_OPTIONS), z.literal('')]).optional(),
  hours: z.coerce.number().int().min(1).max(24),
  estimatedFare: z.number().finite().nonnegative().optional(),
  distanceKm: z.number().finite().nonnegative().optional(),
  minutes: z.number().finite().nonnegative().optional(),
  polyline: z.string().max(20000).nullable().optional(),
  mapImage: z.string().startsWith('data:image/png;base64,').max(2_100_000).nullable().optional(),
  options: z.array(z.object({ vehicle: z.enum(pricingVehiclePreferences), models: z.array(z.string().max(100)).max(Math.max(...Object.values(vehicleModels).map(models => models.length))), fare: z.number().finite().nonnegative().nullable(), bespoke: z.boolean(), quoteRequired: z.boolean().default(false) })).max(Object.values(vehicleModels).reduce((total, models) => total + models.length, 0)).optional(),
}).superRefine((details, context) => {
  if (details.mode === 'Point-to-point' && !details.destination) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['destination'], message: 'Enter your destination.' });
  }
  if (details.vehicle === 'People Mover' && !details.seatingCapacity) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['seatingCapacity'], message: 'Choose your seating capacity.' });
  }
});
export const pricedJourneyDetailsSchema = journeyDetailsSchema.refine(
  details => details.estimatedFare !== undefined,
  { message: 'Calculate your fare before viewing details.', path: ['estimatedFare'] },
);
export type JourneyDetails = z.infer<typeof journeyDetailsSchema>;
export const JOURNEY_DETAILS_KEY = 'yarra-journey-details';
export function formatMinutes(minutes: number) { const total = Math.round(minutes); const h = Math.floor(total / 60); return h ? `${h} h ${total % 60} min` : `${total} min`; }
