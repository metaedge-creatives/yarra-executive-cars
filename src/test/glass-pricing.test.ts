import { describe, expect, it } from 'vitest';
import { pricingVehiclePreferences } from '../components/site/GlassPricing';
describe('hero pricing preferences',()=>{
 it('offers the exact five vehicle preferences requested in the reference',()=>{
  expect([...pricingVehiclePreferences]).toEqual(['Premium Sedan','Executive Sedan','Luxury SUV','Luxury MPV','People Mover']);
 });
});