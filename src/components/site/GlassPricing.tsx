import { Link } from '@tanstack/react-router';
import { vehicleModels, type VehicleCategory } from '@/lib/vehicle-preferences';
import { PlaceInput } from "./PlaceInput";
import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ArrowUpRight, ArrowLeftRight, Route } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useServerFn } from '@tanstack/react-start';
import { estimateFare } from '@/lib/fare.functions';
import { JOURNEY_DETAILS_KEY, journeyDetailsSchema, pricedJourneyDetailsSchema, pricingVehiclePreferences } from '@/lib/journey-details';
export { pricingVehiclePreferences } from '@/lib/journey-details';
export function formatMinutes(m:number){const t=Math.round(m);const h=Math.floor(t/60);return h?`${h} h ${t%60} min`:`${t} min`;}
export function GlassPricing({initialMode='Point-to-point'}:{initialMode?:string}){
 const [mode,setMode]=useState(initialMode);const [journey,setJourney]=useState('One way journey');const [pickup,setPickup]=useState('');const [destination,setDestination]=useState('');const [vehicle,setVehicle]=useState<string>('Executive Sedan');const [hours,setHours]=useState('2');
 const [model,setModel]=useState('');
 const navigate=useNavigate();
 const [error,setError]=useState('');
 const estimate=useServerFn(estimateFare);
 type Estimate=Awaited<ReturnType<typeof estimateFare>>;
 const [estimateResult,setEstimateResult]=useState<(Estimate&{key:string})|null>(null);
 const [busy,setBusy]=useState(false);
 const key=JSON.stringify([mode,journey,pickup,destination,vehicle,hours,model]);
 const current=estimateResult?.key===key ? estimateResult : null;
 const estimatedFare=current?.fare;
 const input={mode,journey,pickup,destination,vehicle,hours,vehicleModel:model,estimatedFare,...(current?{distanceKm:current.distanceKm,minutes:current.minutes,polyline:current.polyline,mapImage:current.mapImage,options:current.options}:{})};
 const canViewDetails=pricedJourneyDetailsSchema.safeParse(input).success;
 const calculateFare=async()=>{const result=journeyDetailsSchema.safeParse(input);if(!result.success){setError(result.error.issues[0]?.message || 'Complete your journey details.');return;}setBusy(true);setError('');setEstimateResult(null);try{const r=await estimate({data:{pickup,destination,vehicle:result.data.vehicle,vehicleModel:model,isReturn:journey==='Return journey',...(mode==='Hourly hire'?{hours:Number(hours)}:{})}});setEstimateResult({...r,key});}catch(e){setError(e instanceof Error?e.message:'Fare could not be calculated.');}finally{setBusy(false);}};
 const openDetails=()=>{const result=pricedJourneyDetailsSchema.safeParse(input);if(!result.success)return;try {sessionStorage.setItem(JOURNEY_DETAILS_KEY,JSON.stringify(result.data)); void navigate({to:'/journey-details'}); } catch { setError('Your browser could not save this journey. Please allow session storage and try again.'); }};
 const control='mt-2 h-11 w-full min-w-0 rounded-md border border-primary/20 bg-background/55 px-3 text-base outline-none transition-colors focus:border-primary';
 return <div className="hero-glass pricing-glass relative w-full max-w-[420px] overflow-visible rounded-lg p-6 md:p-7"><div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4"><div><p className="text-base font-medium text-primary">Your journey, at a glance</p><h3 className="mt-2 text-3xl font-medium">Fare <span className="font-serif-italic text-primary">planner.</span></h3></div><Route className="h-7 w-7 shrink-0 text-primary"/></div>
 <form className="mt-5" onSubmit={e=>{e.preventDefault();calculateFare()}}><div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="min-w-0 text-base">Transfer type<select value={mode} onChange={e=>{setMode(e.target.value);setError('')}} className={control}><option>Point-to-point</option><option>Hourly hire</option></select></label><label className="min-w-0 text-base">Journey type<select value={journey} onChange={e=>setJourney(e.target.value)} disabled={mode==='Hourly hire'} className={control}><option>One way journey</option><option>Return journey</option></select></label></div>
 <div className="mt-4"><label className="block text-base">Pick-up<PlaceInput required value={pickup} onValueChange={v=>{setPickup(v);setError('')}} placeholder="Airport, hotel or address" className={control}/></label>{mode==='Point-to-point'?<label className="mt-4 block text-base"><span className="flex min-h-9 items-center justify-between gap-3"><span>Destination</span><Button type="button" variant="ghost" size="icon" title="Swap pickup and destination" aria-label="Swap pickup and destination" className="h-9 w-9 shrink-0 rounded-full border border-border bg-background text-primary" onClick={()=>{setPickup(destination);setDestination(pickup);setError('')}}><ArrowLeftRight className="h-4 w-4 rotate-90"/></Button></span><PlaceInput required value={destination} onValueChange={v=>{setDestination(v);setError('')}} placeholder="Where are you heading?" className={control}/></label>:<label className="mt-4 block text-base">Hire duration<select value={hours} onChange={e=>setHours(e.target.value)} className={control}>{Array.from({length:24},(_,i)=>i+1).map(n=><option key={n} value={n}>{n} {n===1?'hour':'hours'}</option>)}</select></label>}</div>
 <label className="mt-4 block text-base">Vehicle preference<select value={vehicle} onChange={e=>{setVehicle(e.target.value);setModel('');}} className={control}>{pricingVehiclePreferences.map(v=><option key={v}>{v}</option>)}</select></label>
 <label className="mt-4 block text-base">Preferred model<select value={model} onChange={e=>setModel(e.target.value)} className={control}><option value="">Any available model</option>{vehicleModels[vehicle as VehicleCategory].map(m=><option key={m}>{m}</option>)}</select></label><div className="mt-5 border-y border-primary/20 py-4"><div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"><div><p className="text-base text-muted-foreground">Estimated fare</p><p className="mt-1 text-xl font-medium">{estimatedFare===undefined?'Quote required':`AUD $${estimatedFare.toFixed(2)}`}</p>{estimatedFare!==undefined&&<p className="text-sm text-muted-foreground">Excluding GST</p>}{current&&mode==='Point-to-point'&&<p data-testid="route-summary" className="mt-2 flex items-center gap-2 text-base font-medium text-primary"><Route className="h-4 w-4"/>{current.distanceKm.toFixed(1)} km · {formatMinutes(current.minutes)}</p>}</div><Button type="button" variant="ghost" disabled={!canViewDetails} onClick={openDetails} className="h-auto gap-2 px-0 py-3 text-base text-primary">View details<ArrowUpRight className="h-4 w-4"/></Button></div></div>
 <Button type="submit" disabled={busy} className="mt-5 h-12 w-full justify-between gap-4 px-4 text-base">{busy?'Calculating...':'Calculate fare'}<ArrowUpRight/></Button>{error&&<p role="alert" className="mt-3 text-base text-destructive">{error}</p>}<Button asChild variant="link" className="mt-3 h-auto px-0 text-base"><Link to="/prestige-chauffeur">Rolls-Royce, Bentley & Range Rover enquiries<ArrowUpRight/></Link></Button></form></div>
}
