import { describe, expect, it } from 'vitest';
import { pricingVehiclePreferences } from '../components/site/GlassPricing';
import { journeyDetailsSchema, pricedJourneyDetailsSchema } from '../lib/journey-details';
const journey={mode:'Point-to-point',journey:'One way journey',pickup:'Southbank hotel',destination:'Melbourne Airport',vehicle:'Executive Sedan',hours:2};
describe('hero pricing preferences',()=>{
 it('offers the five reference preferences plus Rolls-Royce and Bentley prestige saloons',()=>{
  expect([...pricingVehiclePreferences]).toEqual(['Premium Sedan','Executive Sedan','Luxury SUV','Luxury MPV','People Mover','Prestige Saloon']);
 });
 it('blocks details without journey information even when a fare exists',()=>{
  expect(pricedJourneyDetailsSchema.safeParse({...journey,pickup:' ',estimatedFare:120}).success).toBe(false);
  expect(pricedJourneyDetailsSchema.safeParse({...journey,destination:' ',estimatedFare:120}).success).toBe(false);
 });
 it('blocks details until a calculated fare exists',()=>{
  expect(journeyDetailsSchema.safeParse(journey).success).toBe(true);
  expect(pricedJourneyDetailsSchema.safeParse(journey).success).toBe(false);
  expect(pricedJourneyDetailsSchema.safeParse({...journey,estimatedFare:120}).success).toBe(true);
  expect(pricedJourneyDetailsSchema.safeParse({...journey,estimatedFare:-1}).success).toBe(false);
 });
 it('accepts hourly information without a point-to-point destination only after pricing',()=>{
  const hourly={...journey,mode:'Hourly hire',destination:'',hours:4};
  expect(pricedJourneyDetailsSchema.safeParse(hourly).success).toBe(false);
  expect(pricedJourneyDetailsSchema.safeParse({...hourly,estimatedFare:240}).success).toBe(true);
 });
});