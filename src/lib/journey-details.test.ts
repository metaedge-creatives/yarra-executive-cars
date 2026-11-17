import { describe, expect, it } from 'vitest';
import { pricedJourneyDetailsSchema } from './journey-details';
import { vehicleModels } from './vehicle-preferences';

describe('calculated journey handoff', () => {
  it('accepts every current model in fare comparisons so calculated details remain available', () => {
    const journey = { mode: 'Hourly hire', journey: 'One way journey', pickup: 'Private venue', destination: '', vehicle: 'Executive Sedan', hours: 2, estimatedFare: 190, options: Object.entries(vehicleModels).map(([vehicle, models]) => ({ vehicle, models: [...models], fare: 190, bespoke: false })) };
    expect(pricedJourneyDetailsSchema.safeParse(journey).success).toBe(true);
    expect(pricedJourneyDetailsSchema.safeParse({ ...journey, estimatedFare: undefined }).success).toBe(false);
  });
});