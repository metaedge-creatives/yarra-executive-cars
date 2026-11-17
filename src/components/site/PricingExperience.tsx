import { vehicleModels, type VehicleCategory } from "@/lib/vehicle-preferences";
import { PlaceInput } from "./PlaceInput";
import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDownUp, ArrowRight, ArrowUpRight, MapPin, Route, Clock3, CalendarDays, Minus, Plus, Compass, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { RiverMotion } from "./RiverMotion";
import { cn } from "@/lib/utils";
import { useServerFn } from "@tanstack/react-start";
import { estimateFare } from "@/lib/fare.functions";
import { RouteMap } from "./RouteMap";
import { BookNowDialog } from "./BookNowDialog";
import { formatMinutes } from "@/lib/journey-details";
import journeyImage from "@/assets/chauffeur-private-venue-yarra.webp";

export function PricingExperience() {
  const [vehicle,setVehicle]=useState<VehicleCategory>("Executive Sedan"); const [model,setModel]=useState("");
  const [mode, setMode] = useState<"Transfer" | "Hourly">("Transfer");
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [hours, setHours] = useState(2);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [preview, setPreview] = useState(false);
  const estimate=useServerFn(estimateFare);
  const [busy,setBusy]=useState(false);const [error,setError]=useState("");
  const [estimateResult,setEstimateResult]=useState<Awaited<ReturnType<typeof estimateFare>>|null>(null);
  const requestId = useRef(0);
  const clearPreview = () => {requestId.current += 1;setBusy(false);setPreview(false);setEstimateResult(null);setError("");};
  async function calculate(){const id=++requestId.current;setPreview(true);setEstimateResult(null);setError("");setBusy(true);try{const result=await estimate({data:{pickup,destination,vehicle,vehicleModel:model,isReturn:false,...(mode==="Hourly"?{hours}:{})}});if(id===requestId.current)setEstimateResult(result);}catch(e){if(id===requestId.current)setError(e instanceof Error?e.message:"Fare could not be calculated.");}finally{if(id===requestId.current)setBusy(false);}}
  const inputClass = "mt-3 h-12 w-full min-w-0 bg-transparent text-lg text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-primary";
  return <main id="top" className="font-sans text-foreground"><Header />
    <section className="relative mt-24 min-h-[410px] overflow-hidden bg-espresso">
      <img src={journeyImage} alt="Chauffeur waiting beside a Mercedes at a private venue" width={1536} height={1024} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-center" />
      <div className="absolute inset-0 bg-espresso/60" />
      <div className="relative mx-auto flex min-h-[410px] max-w-[1300px] flex-col justify-end px-5 pb-12 pt-14 text-espresso-foreground md:px-9">
        <p className="text-base font-medium">Yarra Executive Cars · Pricing</p>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-7"><h1 className="text-[2.4rem] sm:text-5xl font-medium leading-tight md:text-7xl">Your journey.<br /><span className="font-serif-italic">Personally priced.</span></h1><p className="max-w-sm text-lg leading-relaxed">A private transfer. A day at your pace. Begin with the journey you have in mind.</p></div>
      </div>
    </section>
    <section className="px-5 py-12 md:px-9 md:py-16"><div className="mx-auto max-w-[1300px]">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-border pb-7"><div><p className="text-base font-medium text-primary">Journey planner</p><h2 className="mt-3 text-3xl font-medium md:text-4xl">Where will the day <span className="font-serif-italic text-primary">take you?</span></h2></div><span className="flex items-center gap-2 text-base text-muted-foreground"><Compass className="h-5 w-5 text-primary" />Private travel, your way</span></div>
      <div className="grid lg:grid-cols-[1.25fr_1fr]">
        <div className="min-w-0 py-8 lg:pr-12">
          <div role="group" aria-label="Journey type" className="grid grid-cols-2 gap-3">{(["Transfer", "Hourly"] as const).map(m => <Button key={m} type="button" variant="outline" aria-pressed={mode === m} className={cn("h-auto min-h-24 min-w-0 items-start justify-between gap-2 whitespace-normal rounded-md p-3 text-left text-base hover:bg-secondary hover:text-foreground", mode === m ? "border-primary bg-secondary text-primary" : "text-muted-foreground")} onClick={() => { setMode(m); clearPreview(); }}><span className="flex flex-col gap-2">{m === "Transfer" ? "Point to point" : "By the hour"}<span className="font-normal">{m === "Transfer" ? "One destination" : "Your own itinerary"}</span></span>{m === "Transfer" ? <ArrowUpRight className="h-5 w-5" /> : <Clock3 className="h-5 w-5" />}</Button>)}</div>
          <form className="mt-8" onSubmit={e => { e.preventDefault(); void calculate(); document.getElementById("journey-preview")?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }}>
            <div className="relative pl-9">
              <div aria-hidden className="absolute bottom-9 left-[9px] top-7 border-l border-dashed border-primary/40" />
              <label className="relative block border-b border-border pb-4 text-base text-primary"><MapPin className="absolute -left-9 top-1 h-5 w-5" />Starting point<PlaceInput required minLength={3} maxLength={250} value={pickup} onValueChange={v => { setPickup(v); clearPreview(); }} placeholder="Airport, hotel or street address" className={inputClass} /></label>
              {mode === "Transfer" ? <label className="relative mt-6 block border-b border-border pb-4 text-base text-primary"><span aria-hidden className="absolute -left-9 top-1 h-5 w-5 rounded-full border-2 border-primary bg-background" />Destination<PlaceInput required minLength={3} maxLength={250} value={destination} onValueChange={v => { setDestination(v); clearPreview(); }} placeholder="Where shall we take you?" className={inputClass} /></label> : <div className="mt-6 border-b border-border pb-5"><label htmlFor="chauffeur-hours" className="text-base text-primary">Time with your chauffeur</label><div className="mt-4 flex items-center gap-5"><Button type="button" variant="outline" size="icon" aria-label="Reduce hours" disabled={hours <= 1} onClick={() => { setHours(h => h - 1); clearPreview(); }}><Minus /></Button><input id="chauffeur-hours" type="number" min={1} max={24} required value={hours} onChange={e => { setHours(Number(e.target.value)); clearPreview(); }} className="h-12 w-16 bg-transparent text-center text-3xl outline-none" /><span className="text-base text-muted-foreground">hours</span><Button type="button" variant="outline" size="icon" aria-label="Increase hours" disabled={hours >= 24} onClick={() => { setHours(h => h + 1); clearPreview(); }}><Plus /></Button></div></div>}
              {mode === "Transfer" && <span className="absolute right-2 top-[81px] z-10"><Button type="button" variant="outline" size="icon" title="Swap pick-up and destination" aria-label="Swap pick-up and destination" className="h-10 w-10 rounded-full bg-background shadow-sm" onClick={() => { setPickup(destination); setDestination(pickup); clearPreview(); }}><ArrowDownUp /></Button></span>}
            </div>
            <div className="mt-7 grid gap-6 sm:grid-cols-2"><label className="block min-w-0 border-b border-border pb-2 text-base text-muted-foreground"><span className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" />Travel date · optional</span><input type="date" value={date} onChange={e => { setDate(e.target.value); clearPreview(); }} className={inputClass} /></label><label className="block min-w-0 border-b border-border pb-2 text-base text-muted-foreground"><span className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-primary" />Pick-up time · optional</span><input type="time" value={time} onChange={e => { setTime(e.target.value); clearPreview(); }} className={inputClass} /></label></div>
            <div className="mt-7 grid gap-5 sm:grid-cols-2"><label className="block min-w-0 text-base">Vehicle category<select value={vehicle} onChange={e=>{setVehicle(e.target.value as VehicleCategory);setModel("");clearPreview();}} className={inputClass}>{Object.keys(vehicleModels).map(c=><option key={c}>{c}</option>)}</select></label><label className="block min-w-0 text-base">Preferred model<select value={model} onChange={e=>{setModel(e.target.value);clearPreview();}} className={inputClass}><option value="">Any available model</option>{vehicleModels[vehicle].map(m=><option key={m}>{m}</option>)}</select></label></div><Button type="submit" disabled={busy} className="mt-8 h-14 w-full justify-between rounded-md px-5 text-base">{busy?"Calculating...":"Calculate my fare"}<ArrowRight /></Button>
            {error&&<p role="alert" className="mt-4 text-base leading-relaxed text-destructive">{error}</p>}
          </form>
        </div>
        <div id="journey-preview" aria-live="polite" className="relative min-w-0 overflow-hidden border-t border-border bg-secondary/50 px-6 py-9 lg:border-l lg:border-t-0 lg:px-9">
          <RiverMotion className="absolute inset-x-0 bottom-0 h-24" />
          <div className="relative"><div className="flex items-center justify-between gap-4"><p className="text-base font-medium text-primary">{preview ? "Your journey preview" : "The journey ahead"}</p>{preview ? <Check className="h-5 w-5 text-primary" /> : <Route className="h-5 w-5 text-primary" />}</div>
            <h3 className="mt-6 text-3xl font-medium">{mode === "Transfer" ? "From here. To there." : "A day at your pace."}</h3>
            <div className="mt-8 border-l-2 border-primary pl-5"><p className="text-base text-muted-foreground">Pick-up</p><p className="mt-2 break-words text-xl font-medium">{preview ? pickup : "Your starting point"}</p><ArrowRight className="my-5 h-5 w-5 text-primary" /><p className="text-base text-muted-foreground">{mode === "Transfer" ? "Destination" : "Chauffeur hire"}</p><p className="mt-2 break-words text-xl font-medium">{preview ? (mode === "Transfer" ? destination : `${hours} hours, as directed`) : (mode === "Transfer" ? "Your next destination" : "An itinerary of your own")}</p>{preview && (date || time) && <p className="mt-5 text-base text-muted-foreground">{[date, time].filter(Boolean).join(" · ")}</p>}</div>
            <div className="mt-8 grid grid-cols-1 gap-5 border-y sm:grid-cols-2 border-border py-5"><div><p className="text-base text-muted-foreground">{mode==="Hourly"?"Duration":"Distance"}</p><p className="mt-2 text-lg font-medium">{estimateResult?(mode==="Hourly"?`${hours} hours`:`${estimateResult.distanceKm.toFixed(1)} km · ${formatMinutes(estimateResult.minutes)}`):"Not calculated"}</p></div><div><p className="text-base text-muted-foreground">Estimated fare</p><p className="mt-2 text-lg font-medium text-primary">{estimateResult?`AUD $${estimateResult.fare.toFixed(2)}`:"Tailored quote"}</p>{estimateResult&&<p className="mt-2 text-sm text-muted-foreground">Excluding GST</p>}</div></div>
            {estimateResult&&<BookNowDialog className="mt-7 h-12 w-full justify-between px-4 text-base" plan={{mode:mode==="Hourly"?"Hourly hire":"Point-to-point",journey:"One way journey",pickup,destination,hours,vehicle,vehicleModel:model||undefined,estimatedFare:estimateResult.fare,distanceKm:estimateResult.distanceKm}} />}<Button asChild variant="outline" className="mt-3 h-auto min-h-12 w-full justify-between whitespace-normal px-4 py-3 text-left text-base"><Link to="/contact">Request a personal quote<ArrowUpRight /></Link></Button>
          </div>
        </div>
      </div>
    </div></section>
    <section className="border-y border-border bg-secondary/30 px-5 py-12 md:px-9"><div className="mx-auto grid max-w-[1300px] items-center gap-9 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]"><div><p className="text-base font-medium text-primary">Route & travel time</p><h2 className="mt-4 text-3xl font-medium">Your route.<br /><span className="font-serif-italic text-primary">A clearer view.</span></h2><p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">Driving distance and duration are measured when you calculate a transfer fare.</p></div><RouteMap polyline={estimateResult?.polyline} mapImage={estimateResult?.mapImage} pickup={pickup} destination={destination} /></div></section>
    <section className="px-5 py-14 md:px-9"><div className="mx-auto flex max-w-[1300px] flex-wrap items-center justify-between gap-6"><h2 className="text-3xl font-medium">Plans in place? <span className="font-serif-italic text-primary">Let us take it from here.</span></h2><Button asChild variant="outline" className="h-auto min-h-14 max-w-full whitespace-normal gap-5 px-6 py-3 text-left text-base"><Link to="/booking">Reserve your journey<ArrowUpRight /></Link></Button></div></section>
    <Footer /></main>;
}
