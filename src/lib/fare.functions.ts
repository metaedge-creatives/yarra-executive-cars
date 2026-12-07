import { simplifyPolyline } from "@/lib/polyline";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { fareSettingsSchema } from "./fare-calculation";
import { vehicleModels, isModelInCategory, needsBespokeQuote, needsManualQuote, PEOPLE_MOVER_SEATING } from "./vehicle-preferences";
import { MARKET_HOURLY_RATE } from "./market-rates";
import { fareOptions, modelFare } from "./fare-options";

function toBase64(bytes: Uint8Array) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(out);
}

/** Server-rendered Google route image so the key never reaches the browser; null when Maps Static is unavailable. */
async function routeImage(key: string, polyline: string) {
  const path = encodeURIComponent(`color:0x306F91ff|weight:5|enc:${simplifyPolyline(polyline)}`);
  const url = `https://maps.googleapis.com/maps/api/staticmap?size=640x360&scale=2&maptype=roadmap&style=${encodeURIComponent("feature:poi|visibility:off")}&path=${path}&key=${key}`;
  if (url.length > 15000) return null;
  try {
    const r = await fetch(url);
    if (!r.ok) { console.error("Maps Static unavailable", r.status, (await r.text()).slice(0, 200)); return null; }
    const bytes = new Uint8Array(await r.arrayBuffer());
    if (bytes.length > 1_500_000) return null;
    return `data:image/png;base64,${toBase64(bytes)}`;
  } catch (e) { console.error("Maps Static failed", e); return null; }
}

const estimateInputSchema = z.object({pickup:z.string().trim().min(3).max(250),destination:z.string().trim().max(250),vehicle:z.enum(["Executive Sedan","Premium Sedan","Luxury SUV","Luxury MPV","People Mover","Prestige Saloon"]),vehicleModel:z.string().max(100).optional(),customModel:z.string().trim().max(100).optional(),seatingCapacity:z.union([z.enum(PEOPLE_MOVER_SEATING),z.literal("")]).optional(),stops:z.array(z.string().trim().min(3).max(250)).max(3).optional(),isReturn:z.boolean(),hours:z.number().int().min(1).max(24).optional()}).superRefine((data, context) => {
  if (data.vehicle === "People Mover" && !data.seatingCapacity) context.addIssue({code:"custom",path:["seatingCapacity"],message:"Choose 12, 14, 15 or 16 seating capacity for a People Mover quote."});
});

export const estimateFare = createServerFn({method:"POST"})
  .inputValidator(d => estimateInputSchema.parse(d))
  .handler(async({data})=>{
    const {supabaseAdmin:db} = await import("@/integrations/supabase/client.server");
    const [{data:settings,error},{data:maps}] = await Promise.all([db.from("site_settings").select("*").eq("id",1).maybeSingle(),db.from("gateway_secrets").select("secret_key").eq("provider","google_maps").maybeSingle()]);
    if(error) throw new Error("Fare settings could not be loaded.");
    const parsed=fareSettingsSchema.safeParse(settings);
    if(!parsed.success) throw new Error("Fare estimates need approved rates. Please contact the team for a quote.");
    let distanceKm=0,minutes=0,polyline:string|null=null,mapImage:string|null=null;
    if (!isModelInCategory(data.vehicle, data.vehicleModel)) throw new Error("Select a model from your vehicle category.");
    const model=data.vehicleModel || vehicleModels[data.vehicle][0];
    const bespoke=needsBespokeQuote(data.vehicle, model);
    const mapsKey=process.env["GOOGLE_API_KEY"]||maps?.secret_key;
    if(data.hours===undefined){
      if(!data.destination || data.destination.toLowerCase()===data.pickup.toLowerCase()) throw new Error("Enter different pickup and destination addresses.");
      if(!mapsKey) throw new Error("Google Maps is not connected. Please contact the team for a quote.");
      const response=await fetch("https://routes.googleapis.com/directions/v2:computeRoutes",{method:"POST",headers:{"Content-Type":"application/json","X-Goog-Api-Key":mapsKey,"X-Goog-FieldMask":"routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline"},body:JSON.stringify({origin:{address:data.pickup},destination:{address:data.destination},intermediates:(data.stops??[]).map(address=>({address})),travelMode:"DRIVE",routingPreference:"TRAFFIC_UNAWARE"})});
      const result=await response.json() as {error?:{message?:string;details?:{reason?:string}[]};routes?:{distanceMeters?:number;duration?:string;polyline?:{encodedPolyline?:string}}[]};
      const route=result.routes?.[0];
      if(response.status===403){const reason=result.error?.details?.find(d=>d.reason)?.reason;throw new Error(reason==="API_KEY_HTTP_REFERRER_BLOCKED"?"The Google server key is restricted to websites. Set its application restrictions to None or IP addresses in Google Cloud.":reason==="API_KEY_SERVICE_BLOCKED"||reason==="SERVICE_DISABLED"?"Enable Routes API and allow it on the Google server key in Google Cloud.":"Google denied route access. Check Routes API, billing and the server key restrictions.");}
      if(!response.ok) throw new Error(`Google Routes (${response.status}): ${result.error?.message??"Route calculation unavailable."}`);
      if(!route || !route.duration || !/^\d+(\.\d+)?s$/.test(route.duration)) throw new Error("No driving route found. Please check both addresses.");
      distanceKm=(route.distanceMeters??0)/1000;minutes=Number(route.duration.slice(0,-1))/60;
      polyline=route.polyline?.encodedPolyline??null;
      if(polyline) mapImage=await routeImage(mapsKey,polyline);
    }
    const rates={...parsed.data,hourly_rate:parsed.data.hourly_rate||MARKET_HOURLY_RATE};
    const quoteRequired=needsManualQuote(data.vehicle, data.customModel);
    return {fare:quoteRequired?null:modelFare(rates,data.vehicle,model,distanceKm,minutes,data.isReturn,data.hours),quoteRequired,distanceKm,minutes,bespoke,polyline,mapImage,options:fareOptions(rates,distanceKm,minutes,data.isReturn,data.hours)};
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
