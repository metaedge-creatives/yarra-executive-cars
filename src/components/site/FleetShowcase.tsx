import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Users, Briefcase, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { fleet, photoCredits } from "./data";
import { Eyebrow, Reveal } from "./Reveal";

export function FleetShowcase({ page = false }: { page?: boolean }) {
  const [selected, setSelected] = useState(0);
  const car = fleet[selected];
  if (!car) return null;
  const move = (direction: number) => setSelected((selected + direction + fleet.length) % fleet.length);
  return (
    <section id="fleet" className={cn("overflow-hidden border-y border-border bg-secondary px-5 pb-20 scroll-mt-28 md:px-10", page ? "pt-40" : "pt-20")}>
      <div className="mx-auto max-w-[1400px]">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow n="04">The Yarra collection</Eyebrow>
            {page ? <h1 className="mt-5 text-5xl font-medium leading-tight md:text-7xl">The Fleet<span className="text-accent">.</span></h1> : <h2 className="mt-5 text-4xl font-medium leading-tight md:text-6xl">A car for your <span className="font-serif-italic text-accent">occasion.</span></h2>}
          </div>
          <p className="max-w-sm text-base leading-relaxed text-muted-foreground">Quiet comfort. Immaculate presentation. A collection chosen for the way you travel.</p>
        </Reveal>
        <div role="tablist" aria-label="Vehicle collection" className="no-scrollbar mt-10 flex gap-7 overflow-x-auto border-b border-border md:gap-10">
          {fleet.map((f, i) => <Button key={f.name} role="tab" aria-selected={selected === i} aria-controls="fleet-display" id={`vehicle-tab-${i}`} variant="ghost" onClick={() => setSelected(i)} className={cn("h-14 shrink-0 rounded-none border-b-2 px-0 text-base hover:bg-transparent hover:text-accent", selected === i ? "border-accent text-accent" : "border-transparent text-muted-foreground")}><span className="mr-1 text-base opacity-50">0{i + 1}</span>{f.name}</Button>)}
        </div>
        <div id="fleet-display" role="tabpanel" aria-labelledby={`vehicle-tab-${selected}`} className="relative grid items-center gap-8 py-10 lg:grid-cols-[1.65fr_1fr] lg:gap-14 lg:py-14">
          <div className="relative min-w-0">
            <span aria-hidden className="pointer-events-none absolute inset-x-0 top-2 text-center font-serif-italic text-6xl text-accent/20 md:text-8xl">{car.name.split(" ")[1]}</span>
            <img key={car.image} src={car.image} alt={car.model} className="relative aspect-[16/10] w-full animate-rise rounded-md object-contain" />
            <p className="mt-3 text-base text-muted-foreground">Photo: <a href={photoCredits[selected]?.source} target="_blank" rel="noreferrer" className="underline">{photoCredits[selected]?.author}</a> · <a href={photoCredits[selected]?.licenseUrl} target="_blank" rel="noreferrer" className="underline">{photoCredits[selected]?.license}</a></p>
            <div className="flex items-center justify-between border-t border-border pt-5">
              <span className="text-base text-muted-foreground">The collection <span className="ml-3 text-foreground">0{selected + 1} / 0{fleet.length}</span></span>
              <div className="flex gap-2"><Button variant="outline" size="icon" className="rounded-full" aria-label="Previous vehicle" onClick={() => move(-1)}><ArrowLeft /></Button><Button variant="outline" size="icon" className="rounded-full" aria-label="Next vehicle" onClick={() => move(1)}><ArrowRight /></Button></div>
            </div>
          </div>
          <div key={car.name} className="animate-rise">
            <p className="text-base text-riverbank">Chauffeur-driven / {car.name}</p>
            <h3 className="mt-4 text-3xl font-medium leading-tight md:text-4xl">{car.model.replace(" or similar", "")}</h3>
            <p className="mt-2 text-base text-muted-foreground">Reference vehicle photography · exact model and year confirmed when booking</p>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">{car.text}</p>
            <div className="mt-8 grid grid-cols-2 gap-4 border-y border-border py-5">
              <div><Users className="mb-3 h-5 w-5 text-accent" /><p className="text-lg font-medium">{car.pax} passengers</p><p className="mt-1 text-base text-muted-foreground">Private cabin</p></div>
              <div><Briefcase className="mb-3 h-5 w-5 text-accent" /><p className="text-lg font-medium">{car.bags}</p><p className="mt-1 text-base text-muted-foreground">Luggage capacity</p></div>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-base text-muted-foreground"><span className="flex gap-2"><Check className="h-3.5 w-3.5 text-accent" />Professional chauffeur</span><span className="flex gap-2"><Check className="h-3.5 w-3.5 text-accent" />Fixed-price quote</span></div>
            <Button asChild size="lg" className="mt-8 h-12 w-full justify-between rounded-none px-5"><a href="/#book">Enquire about this car<ArrowUpRight /></a></Button>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-2 md:gap-4">
          {fleet.map((f, i) => <Button key={f.name} variant="ghost" aria-label={`Select ${f.name}`} aria-pressed={selected === i} onClick={() => setSelected(i)} className={cn("group h-auto min-w-0 flex-col rounded-none border-t-2 px-1 py-3 text-foreground hover:bg-card hover:text-card-foreground focus-visible:bg-card focus-visible:text-card-foreground", selected === i ? "border-accent bg-card text-card-foreground" : "border-border")}><img src={f.image} alt="" className="aspect-[16/10] w-full object-contain mix-blend-multiply transition-transform group-hover:scale-105" /><span className="hidden whitespace-normal text-center text-base md:block">{f.name}</span></Button>)}
        </div>
        {!page && <div className="mt-9 flex justify-end"><Button asChild variant="link" className="px-0 text-accent"><Link to="/fleet">Explore the full collection<ArrowUpRight /></Link></Button></div>}
      </div>
    </section>
  );
}