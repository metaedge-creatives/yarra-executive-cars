import { describe, expect, it } from "vitest";
import { calculateFare, distanceFare, fareSettingsSchema, type FareSettings } from "./fare-calculation";
// Test rates only, never used as the owner's prices.
const s: FareSettings = { min_fare: 100,min_km: 10,per_km: 4,tier_km: 20,tier_per_km: 3,extra_km: 40,extra_per_km: 2,return_multiplier: 2,premium_percent: 50,suv_surcharge: 25,mpv_percent: 30,people_mover_multiplier: 2,hourly_rate: 80 };
describe("Saved fare calculation", () => {
  it("keeps the minimum within included kilometres", () => expect(distanceFare(s, 5)).toBe(100));
  it("calculates each distance tier separately", () => expect(distanceFare(s, 50)).toBe(220));
  it("applies the saved vehicle and return adjustments", () => expect(calculateFare(s,50,"Premium Sedan",true)).toBe(660));
  it("uses the approved hourly rate", () => expect(calculateFare(s,0,"Executive Sedan",false,3)).toBe(240));
  it("uses the authorized market hourly tariff when no override is saved",()=>expect(calculateFare({...s,hourly_rate:0},0,"Executive Sedan",false,2)).toBe(190));
  it("does not invent a fare when settings are empty", () => expect(fareSettingsSchema.safeParse({...s,min_fare:0,per_km:0}).success).toBe(false));
  it("charges the first rate throughout when additional tiers are disabled",()=>expect(distanceFare({...s,tier_km:0,extra_km:0},50)).toBe(260));
  it("defaults the admin-only custom model charge to zero and rejects negative values",()=>{
    expect(fareSettingsSchema.parse(s).custom_model_surcharge).toBe(0);
    expect(fareSettingsSchema.safeParse({...s,custom_model_surcharge:-1}).success).toBe(false);
  });
});