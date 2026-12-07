import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Calculator, Save } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { PageTitle } from "./ui";
import { calculateFare, fareSettingsSchema, type FareSettings as Rates } from "@/lib/fare-calculation";
import { estimateFare, saveFareSettings } from "@/lib/fare.functions";
import { formatMinutes } from "@/lib/journey-details";
import { vehicleModels, type VehicleCategory } from "@/lib/vehicle-preferences";
import { MARKET_HOURLY_RATE, PRESTIGE_HOURLY_RATES } from "@/lib/market-rates";

const fields: [keyof Rates,string][] = [["min_fare","Minimum fare (AUD)"],["min_km","Included kilometres"],["per_km","Per kilometre (AUD)"],["tier_km","Second tier starts at (km)"],["tier_per_km","Second tier per kilometre (AUD)"],["extra_km","Long-distance tier starts at (km)"],["extra_per_km","Long-distance rate (AUD)"],["return_multiplier","Return multiplier"],["premium_percent","Premium Sedan increase (%)"],["suv_surcharge","SUV surcharge (AUD)"],["mpv_percent","MPV increase (%)"],["people_mover_multiplier","People Mover multiplier"],["hourly_rate","Hourly rate (AUD)"],["custom_model_surcharge","Custom model additional charge (AUD)"]];
const errorMessage=(e:unknown)=>e instanceof Error&&"issues" in e ? "Set an approved minimum fare and kilometre rate, and check the tier values." : e instanceof Error?e.message:"Fare could not be calculated.";
export function FareSettings() {
  const qc=useQueryClient(); const save=useServerFn(saveFareSettings); const estimate=useServerFn(estimateFare);
  const query=useQuery({queryKey:["admin","site_settings"],queryFn:async()=>{const {data,error}=await supabase.from("site_settings").select("*").eq("id",1).single();if(error)throw error;return data;}});
  const [form,setForm]=useState<Record<string,number>>({}); const [modelRates,setModelRates]=useState<Record<string,string>>({}); const [busy,setBusy]=useState(false); const [error,setError]=useState("");
  const [distance,setDistance]=useState(""); const [pickup,setPickup]=useState("");const [destination,setDestination]=useState("");
  const [vehicle,setVehicle]=useState("Executive Sedan");const [journey,setJourney]=useState("One way");const [hours,setHours]=useState(2);
  const [result,setResult]=useState<{fare:number|null;distanceKm:number;minutes:number}|null>(null);
  useEffect(()=>{if(query.data){setForm(Object.fromEntries(fields.map(([key])=>[key,Number(query.data[key])])));const saved=(query.data.model_hourly_rates??{}) as Record<string,number>;setModelRates(Object.fromEntries(Object.entries(saved).map(([k,v])=>[k,String(v)])));}},[query.data]);
  const modelRatesClean=()=>Object.fromEntries(Object.entries(modelRates).filter(([,v])=>v.trim()!==""&&Number(v)>0).map(([k,v])=>[k,Number(v)]));
  const defaultHourly=(vehicle:VehicleCategory,model:string)=>{if(PRESTIGE_HOURLY_RATES[model])return PRESTIGE_HOURLY_RATES[model];try{return calculateFare({...fareSettingsSchema.parse({...form,model_hourly_rates:{}})},0,vehicle,false,1);}catch{return form["hourly_rate"]||MARKET_HOURLY_RATE;}};
  async function saveRates(e:React.FormEvent){e.preventDefault();setError("");setBusy(true);try{await save({data:fareSettingsSchema.parse({...form,model_hourly_rates:modelRatesClean()})});await qc.invalidateQueries({queryKey:["admin","site_settings"]});toast.success("Fare rates saved");}catch(e){setError(errorMessage(e));}finally{setBusy(false);}}
  async function calculate(e:React.FormEvent){e.preventDefault();setResult(null);setError("");setBusy(true);try{
    if(distance!=="" && journey!=="Hourly"){const s=fareSettingsSchema.parse(query.data);const km=Number(distance);setResult({fare:calculateFare(s,km,vehicle,journey==="Return"),distanceKm:km,minutes:0});}
    else setResult(await estimate({data:{pickup,destination,vehicle:vehicle as "Executive Sedan",isReturn:journey==="Return",...(journey==="Hourly"?{hours}:{})}}));
  }catch(e){setError(errorMessage(e));}finally{setBusy(false);}}
  const configured=fareSettingsSchema.safeParse(query.data).success;
  return <div><PageTitle eyebrow="Pricing" title="Fares & estimator"/><div className="mb-6 flex flex-wrap items-center gap-3 border-y border-border py-4"><Calculator className="size-5 text-primary"/><span className="font-medium">{configured?"Saved rates ready":"Approved rates required"}</span></div>
    {error&&<p role="alert" className="mb-5 whitespace-pre-wrap text-destructive">{error}</p>}
    {query.isError?<p role="alert">Fare settings could not be loaded.</p>:query.isPending?<p>Loading rates...</p>:<div className="grid gap-10 xl:grid-cols-[1.2fr_1fr]">
      <form onSubmit={saveRates}><h2 className="mb-5 text-xl font-semibold">Owner rates</h2><p className="mb-5 text-base text-muted-foreground">An hourly rate of 0 uses the authorized market estimate of AUD 95. Prestige estimates: Rolls-Royce Ghost AUD 800/hour and Phantom AUD 1,200/hour, excluding GST. Transfers bill rounded driving hours with a one-hour minimum. Custom model requests always require a manual quotation; the additional charge is for your admin quote only and is never shown on the website.</p><div className="grid gap-5 sm:grid-cols-2">{fields.map(([key,label])=><label key={key}><span className="admin-label">{label}</span><input type="number" required min="0" step="any" className="admin-input" value={form[key]??""} onChange={e=>setForm({...form,[key]:Number(e.target.value)})}/></label>)}</div><h2 className="mb-2 mt-10 text-xl font-semibold">Hourly rate per car</h2><p className="mb-5 text-base text-muted-foreground">Set each car's own hourly rate (AUD, excluding GST). Leave empty to use the default shown in grey.</p><div className="space-y-6">{(Object.keys(vehicleModels) as VehicleCategory[]).map(cat=><div key={cat}><p className="mb-3 font-semibold text-primary">{cat}</p><div className="grid gap-4 sm:grid-cols-2">{vehicleModels[cat].map(model=><label key={model}><span className="admin-label">{model}</span><input type="number" min="0" step="any" aria-label={`${model} hourly rate`} className="admin-input" placeholder={`Default ${defaultHourly(cat,model).toFixed(0)} / hour`} value={modelRates[model]??""} onChange={e=>setModelRates({...modelRates,[model]:e.target.value})}/></label>)}</div></div>)}</div><Button type="submit" disabled={busy} className="mt-6"><Save className="size-4"/>Save rates</Button></form>
      <form onSubmit={calculate} className="space-y-5 border-t border-border pt-6 xl:border-l xl:border-t-0 xl:pl-8 xl:pt-0"><h2 className="text-xl font-semibold">Fare estimator</h2>
        <label className="block"><span className="admin-label">Journey</span><select className="admin-input" value={journey} onChange={e=>{setJourney(e.target.value);setResult(null);}}>{["One way","Return","Hourly"].map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="block"><span className="admin-label">Vehicle</span><select className="admin-input" value={vehicle} onChange={e=>{setVehicle(e.target.value);setResult(null);}}>{["Executive Sedan","Premium Sedan","Luxury SUV","Luxury MPV"].map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="block"><span className="admin-label">Pickup</span><input className="admin-input" value={pickup} onChange={e=>{setPickup(e.target.value);setResult(null);}} placeholder="Full address"/></label>
        {journey==="Hourly"?<label className="block"><span className="admin-label">Hours</span><input type="number" min="1" max="24" className="admin-input" value={hours} onChange={e=>{setHours(Number(e.target.value));setResult(null);}}/></label>:<><label className="block"><span className="admin-label">Destination</span><input className="admin-input" value={destination} onChange={e=>{setDestination(e.target.value);setResult(null);}} placeholder="Full address"/></label><label className="block"><span className="admin-label">Known distance (km), optional</span><input type="number" min="0" step="0.1" className="admin-input" value={distance} onChange={e=>{setDistance(e.target.value);setResult(null);}}/></label></>}
        <Button type="submit" disabled={busy}><Calculator className="size-4"/>{busy?"Calculating...":"Calculate fare"}</Button>
        {result&&<div aria-live="polite" className="border-y border-border py-6"><p className="text-muted-foreground">Estimated fare, excluding GST</p><p className="mt-2 text-3xl font-semibold text-primary">{result.fare===null?"Quote Required":`AUD $${result.fare.toFixed(2)}`}</p>{journey!=="Hourly"&&<p className="mt-3">{result.distanceKm.toFixed(1)} km {result.minutes>0?` · ${formatMinutes(result.minutes)}`:" · entered distance"}</p>}</div>}
      </form></div>}
  </div>;
}