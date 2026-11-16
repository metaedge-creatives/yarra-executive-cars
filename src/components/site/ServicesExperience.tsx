import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Reveal } from "./Reveal";
import { RiverMotion } from "./RiverMotion";
import { servicePages as serviceOverview } from "./service-pages";
import hero from "@/assets/corporate-southbank-grounded-branded.jpg";

const categories = ["All services", "City travel", "Business", "Airport & hotel"] as const;
export function ServicesExperience() {
  const [category, setCategory] = useState<string>("All services");
  const visible = serviceOverview.filter(s=>category === "All services" || s.category === category);
  return <main className="font-sans text-foreground antialiased"><Header/>
    <section className="relative mt-20 min-h-[590px] overflow-hidden bg-espresso md:min-h-[640px]">
      <img src={hero} alt="Chauffeur welcoming business travellers beside an executive car" width={1536} height={1024} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-[58%_center]"/>
      <div className="absolute inset-0 bg-espresso/55"/>
      <div className="relative mx-auto flex min-h-[590px] max-w-[1300px] flex-col justify-end px-5 pb-12 pt-20 text-espresso-foreground md:min-h-[640px] md:px-9 md:pb-14">
        <p className="text-base font-medium">Yarra Executive Cars</p><h1 className="mt-5 max-w-3xl text-[2.4rem] sm:text-5xl font-medium leading-tight md:text-7xl">Chauffeur services<br/><span className="font-serif-italic">wherever you travel.</span></h1>
        <div className="mt-7 flex flex-wrap items-end justify-between gap-7"><p className="max-w-xl text-lg leading-relaxed">Business days. Airport arrivals. Your time in the city. A personal journey, with the care it deserves.</p><Button asChild variant="outline" className="h-12 gap-4 border-espresso-foreground/60 bg-transparent text-base text-espresso-foreground hover:bg-espresso-foreground hover:text-espresso"><a href="#services">Explore our services<ArrowDown className="h-4 w-4"/></a></Button></div>
      </div>
    </section>
    <section id="services" className="scroll-mt-32 px-5 py-14 md:px-9 md:py-20"><div className="mx-auto max-w-[1300px]">
      <div className="grid items-end gap-7 border-b border-border pb-9 lg:grid-cols-[1.3fr_1fr]"><div><p className="text-base font-medium text-primary">The right service, for your day</p><h2 className="mt-4 text-4xl font-medium leading-tight md:text-5xl">Your chauffeur.<br/><span className="font-serif-italic text-primary">Many ways to arrive.</span></h2></div><p className="max-w-lg text-lg leading-relaxed text-muted-foreground">Choose the journey that suits you. Our chauffeur services bring together executive vehicles, professional chauffeurs and thoughtful attention to your travel plans.</p></div>
      <div role="group" aria-label="Filter services" className="mb-10 mt-7 flex flex-wrap gap-3">{categories.map(c=><Button key={c} variant={category===c?"default":"ghost"} onClick={()=>setCategory(c)} className="h-11 rounded-md px-4 text-base">{c}</Button>)}<Button asChild variant="outline"><Link to="/services/hourly-hire">Hourly Chauffeur Hire<ArrowUpRight/></Link></Button><Button asChild variant="outline"><Link to="/prestige-chauffeur">Prestige Chauffeur<ArrowUpRight/></Link></Button></div>
      <div className="grid gap-x-7 gap-y-10 md:grid-cols-2 lg:grid-cols-3">{visible.map((s,i)=><Reveal key={s.title} delay={(i%3)*80}><article id={`service-${serviceOverview.indexOf(s)+1}`} className="group h-full scroll-mt-32 overflow-hidden rounded-lg border border-border bg-card transition-shadow duration-500 hover:shadow-soft">
        <Link to={s.to} aria-label={`Explore ${s.title}`} className="block overflow-hidden"><img src={s.image} alt={s.title} width={1536} height={1024} loading="lazy" className="aspect-[3/2] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"/></Link>
        <div className="px-6 pb-7 pt-6"><p className="text-base font-medium text-primary">{s.category}</p><h3 className="mt-3 text-2xl font-medium leading-snug">{s.title}</h3><p className="mt-4 text-base leading-relaxed text-muted-foreground">{s.text}</p><div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-base text-muted-foreground">{s.details.map(d=><span key={d} className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-primary"/>{d}</span>)}</div><div className="mt-6 flex items-center justify-between border-t border-border pt-5"><span className="text-base text-muted-foreground">Your journey, personally arranged</span><Button asChild variant="outline" size="icon" className="ml-3 h-11 w-11 shrink-0 rounded-full hover:bg-primary hover:text-primary-foreground" title={`Explore ${s.title}`}><Link to={s.to} aria-label={`Explore ${s.title}`}><ArrowUpRight className="h-5 w-5"/></Link></Button></div></div>
      </article></Reveal>)}</div>
    </div></section>
    <section className="relative overflow-hidden border-t border-border bg-secondary/60 px-5 py-16 md:px-9 md:py-20"><RiverMotion className="absolute inset-x-0 bottom-0 h-24"/><div className="relative mx-auto flex max-w-[1300px] flex-wrap items-center justify-between gap-8"><div><p className="text-base font-medium text-primary">Let us take care of the journey</p><h2 className="mt-4 text-4xl font-medium leading-tight">Your next destination.<br/><span className="font-serif-italic text-primary">Our personal attention.</span></h2></div><div className="flex flex-wrap gap-4"><Button asChild className="h-14 gap-5 px-6 text-base"><Link to="/booking">Plan your journey<ArrowRight/></Link></Button><Button asChild variant="outline" className="h-14 gap-4 px-6 text-base"><Link to="/contact">Talk to our team<ArrowUpRight/></Link></Button></div></div></section><Footer/>
  </main>;
}