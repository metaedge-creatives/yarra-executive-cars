import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { calculateFare, fareSettingsSchema } from "./fare-calculation";

export const estimateFare = createServerFn({method:"POST"})
  .inputValidator(d => z.object({pickup:z.string().trim().min(3).max(250),destination:z.string().trim().max(250),vehicle:z.enum(["Executive Sedan","Premium Sedan","Luxury SUV","Luxury MPV","People Mover"]),isReturn:z.boolean(),hours:z.number().int().min(1).max(24).optional()}).parse(d))
  .handler(async({data})=>{
    const {supabaseAdmin:db} = await import("@/integrations/supabase/client.server");
    const [{data:settings,error},{data:maps}] = await Promise.all([db.from("site_settings").select("*").eq("id",1).maybeSingle(),db.from("gateway_secrets").select("secret_key").eq("provider","google_maps").maybeSingle()]);
    if(error) throw new Error("Fare settings could not be loaded.");
    const parsed=fareSettingsSchema.safeParse(settings);
    if(!parsed.success) throw new Error("Fare estimates need approved rates. Please contact the team for a quote.");
    let distanceKm=0,minutes=0;
    const mapsKey=maps?.secret_key||process.env["GOOGLE_API_KEY"];
    if(data.hours===undefined){
      if(!data.destination || data.destination.toLowerCase()===data.pickup.toLowerCase()) throw new Error("Enter different pickup and destination addresses.");
      if(!mapsKey) throw new Error("Google Maps is not connected. Please contact the team for a quote.");
      const response=await fetch("https://routes.googleapis.com/directions/v2:computeRoutes",{method:"POST",headers:{"Content-Type":"application/json","X-Goog-Api-Key":mapsKey,"X-Goog-FieldMask":"routes.distanceMeters,routes.duration"},body:JSON.stringify({origin:{address:data.pickup},destination:{address:data.destination},travelMode:"DRIVE",routingPreference:"TRAFFIC_UNAWARE"})});
      const result=await response.json() as {routes?:{distanceMeters?:number;duration?:string}[]};
      const route=result.routes?.[0];
      if(!response.ok) console.error("Routes API failed",response.status,JSON.stringify(result).slice(0,300));
      if(!response.ok || !route?.distanceMeters) throw new Error("Google could not calculate this route. Check the addresses and enable Routes API for the saved key.");
      distanceKm=route.distanceMeters/1000;minutes=Math.ceil(Number(route.duration?.replace("s","") ?? 0)/60);
    }
    return {fare:calculateFare(parsed.data,distanceKm,data.vehicle,data.isReturn,data.hours),distanceKm,minutes};
  });

export const saveFareSettings = createServerFn({method:"POST"}).middleware([requireSupabaseAuth])
  .inputValidator(d=>fareSettingsSchema.parse(d)).handler(async({context,data})=>{
    const {data:allowed} = await context.supabase.rpc("has_role",{_user_id:context.userId,_role:"admin"});
    if(!allowed) throw new Error("Only the owner can change rates.");
    const {error}=await context.supabase.from("site_settings").upsert({id:1,...data,updated_at:new Date().toISOString()});
    if(error) throw error;
    return {ok:true};
  });
export const suggestPlaces = createServerFn({method:"POST"})
  .inputValidator(d => z.object({input:z.string().trim().min(2).max(120),sessionToken:z.string().uuid()}).parse(d))
  .handler(async({data})=>{
    let key=process.env["GOOGLE_API_KEY"];
    if(!key){const {supabaseAdmin:db} = await import("@/integrations/supabase/client.server");const {data:maps}=await db.from("gateway_secrets").select("secret_key").eq("provider","google_maps").maybeSingle();key=maps?.secret_key??undefined;}
    if(!key) return {suggestions:[] as string[]};
    const r=await fetch("https://places.googleapis.com/v1/places:autocomplete",{method:"POST",headers:{"Content-Type":"application/json","X-Goog-Api-Key":key,"X-Goog-FieldMask":"suggestions.placePrediction.text.text"},body:JSON.stringify({input:data.input,sessionToken:data.sessionToken,includedRegionCodes:["au"]})});
    if(!r.ok){console.error("Places autocomplete failed",r.status,(await r.text()).slice(0,300));return {suggestions:[] as string[]};}
    const j=await r.json() as {suggestions?:{placePrediction?:{text?:{text?:string}}}[]};
    return {suggestions:(j.suggestions??[]).map(s=>s.placePrediction?.text?.text).filter((s):s is string=>!!s).slice(0,5)};
  });
