import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDownUp, ArrowRight, ArrowUpRight, MapPin, Route, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { RiverMotion } from "./RiverMotion";
import { cn } from "@/lib/utils";

export function PricingExperience() {
  const [mode, setMode] = useState<"Transfer" | "Hourly">("Transfer");
  const [pickup, setPickup] = useState(""); const [destination, setDestination] = useState("");
  const [hours, setHours] = useState(2);
  const [preview, setPreview] = useState(false);
  return <main id="top" className="font-sans text-foreground"><Header />
    <section className="relative overflow-hidden px-5 pb-14 pt-36 md:px-9 lg:pt-44"><RiverMotion className="absolute inset-x-0 bottom-0 h-20"/><div className="relative mx-auto max-w-[1300px]"><p className="text-base font-medium text-primary">Pricing · Journey planner</p><div className="mt-5 grid gap-7 lg:grid-cols-[1.4fr_1fr]"><h1 className="text-5xl font-medium leading-tight md:text-7xl">Every journey.<br/><span className="font-serif-italic text-primary">Its own possibilities.</span></h1><p className="max-w-md self-end text-lg leading-relaxed text-muted-foreground">From a riverside hotel to your next flight. Start with your pick-up, destination and travel plans.</p></div></div></section>
    <section className="px-5 pb-16 pt-8 md:px-9"><div className="mx-auto max-w-[1300px] border-y border-border">
      <div className="mx-auto max-w-3xl">
        <div className="min-w-0 py-9 lg:py-12"><div className="flex items-center justify-between gap-5"><h2 className="text-3xl font-medium">Where to?</h2><div className="flex border-b border-border">{(["Transfer","Hourly"] as const).map(m=><Button key={m} type="button" variant="ghost" className={cn("rounded-none border-b-2 px-4 text-base hover:bg-transparent hover:text-primary",mode===m?"border-primary text-primary":"border-transparent text-muted-foreground")} onClick={()=>{setMode(m);setPreview(false);}}>{m}</Button>)}</div></div>
          <form className="mt-9" onSubmit={e=>{e.preventDefault();setPreview(true);}}>
            <div className="relative pl-9"><div aria-hidden className="absolute bottom-8 left-[9px] top-8 border-l border-dashed border-primary/40"/>
              <label className="relative block border-b border-border pb-6 text-base text-muted-foreground"><MapPin className="absolute -left-9 top-1 h-5 w-5 text-primary"/>Your starting point<input required minLength={3} maxLength={250} value={pickup} onChange={e=>{setPickup(e.target.value);setPreview(false);}} placeholder="Airport, hotel or street address" className="mt-3 w-full min-w-0 bg-transparent text-xl text-foreground outline-none placeholder:text-muted-foreground/60"/></label>
              {mode==="Transfer" ? <label className="relative mt-6 block border-b border-border pb-6 text-base text-muted-foreground"><span className="absolute -left-9 top-1 grid h-5 w-5 place-items-center"><span className="h-3 w-3 rounded-full border-2 border-primary bg-background"/></span>Your destination<input required minLength={3} maxLength={250} value={destination} onChange={e=>{setDestination(e.target.value);setPreview(false);}} placeholder="Where shall we take you?" className="mt-3 w-full min-w-0 bg-transparent text-xl text-foreground outline-none placeholder:text-muted-foreground/60"/></label>:<label className="mt-6 block border-b border-border pb-6 text-base text-muted-foreground">Time with your chauffeur<input type="number" min={1} max={24} required value={hours} onChange={e=>setHours(Number(e.target.value))} className="mt-3 block w-full bg-transparent text-xl text-foreground outline-none"/></label>}
              {mode==="Transfer" && <Button type="button" variant="outline" size="icon" title="Swap pick-up and destination" aria-label="Swap pick-up and destination" className="absolute -right-1 top-[88px] h-9 w-9 rounded-full bg-background" onClick={()=>{setPickup(destination);setDestination(pickup);setPreview(false);}}><ArrowDownUp className="h-4 w-4"/></Button>}
            </div>
            <label className="mt-7 block text-base text-muted-foreground">Travel date (optional)<input type="date" className="mt-3 h-12 w-full min-w-0 border-b border-border bg-transparent text-base text-foreground outline-none focus:border-primary"/></label>
            <Button type="submit" className="mt-9 h-14 w-full justify-between rounded-md px-6 text-base">Preview my journey<ArrowRight/></Button><p className="mt-4 text-base leading-relaxed text-muted-foreground">Live distance and price estimates are not available yet. You can request a quote from our team.</p>
          </form>
        </div>
      </div>
    </div></section>
    <section className="px-5 pb-20 md:px-9"><div className="mx-auto max-w-[1300px]"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-base font-medium text-primary">The journey ahead</p><h2 className="mt-4 text-3xl font-medium md:text-4xl">A clearer picture of your trip.</h2></div><div className="flex gap-6 text-base text-muted-foreground"><span className="flex gap-2"><Route className="h-5 w-5"/>Distance pending</span><span className="flex gap-2"><Clock3 className="h-5 w-5"/>Time pending</span></div></div>
      <div className="mt-8 grid min-h-[280px] items-center gap-8 border-y border-border bg-secondary/40 px-6 py-10 md:grid-cols-[1fr_1fr] md:px-10"><div><MapPin className="h-9 w-9 text-primary" strokeWidth={1.3}/><h3 className="mt-5 text-2xl font-medium">Your route map</h3><p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">Google Maps is not connected yet. Route, distance and travel time will appear here once it is available.</p></div><div className="min-w-0 border-l-2 border-primary pl-6"><p className="text-base text-primary">{preview?"Your journey preview":"Your journey"}</p><p className="mt-4 break-words text-xl font-medium">{preview?pickup:"Starting point not selected"}</p><ArrowRight className="my-4 h-5 w-5 text-muted-foreground"/><p className="break-words text-xl font-medium">{preview?(mode==="Hourly"?`${hours} hours with your chauffeur`:destination):"Destination not selected"}</p>{preview && <Button asChild variant="outline" className="mt-6 gap-3"><Link to="/contact">Ask our team for a quote<ArrowUpRight/></Link></Button>}</div></div>
    </div></section><Footer/></main>;
}