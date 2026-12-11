import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUpRight, Briefcase, CalendarCheck, ChevronDown, CreditCard, MapPin, Plane, Route as RouteIcon, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Reveal } from "./Reveal";
import { RiverMotion } from "./RiverMotion";
import { collection } from "./collection";
import { locationImage } from "./location-assets";
import type { LocationPage } from "@/lib/locations";

const highlightIcons = [Plane, Briefcase, RouteIcon, Sparkles];
const promises = [
  { icon: ShieldCheck, title: "Accredited service", text: "Victoria Department of Transport accredited provider." },
  { icon: UserRound, title: "Personally confirmed", text: "Every request is reviewed by our team before it is reserved." },
  { icon: CreditCard, title: "Flexible payment", text: "Card, cash, PayID, EFT or Cab Charge." },
  { icon: CalendarCheck, title: "Planned around you", text: "Transfers, return journeys or hourly hire." },
];

function HeroImage({ loc, className, priority = false, sizes }: { loc: LocationPage; className: string; priority?: boolean; sizes: string }) {
  const img = locationImage(loc);
  const [failed, setFailed] = useState(false);
  if (!img.src || failed) return <div className={`${className} grid place-items-center bg-secondary text-muted-foreground`}><div className="flex flex-col items-center gap-3 p-6"><MapPin className="size-8" /><span className="text-sm">{loc.suburb}</span><span className="text-xs">Local photograph unavailable</span></div></div>;
  return <img key={img.src} src={img.src} {...(img.srcSet ? { srcSet: img.srcSet, sizes } : {})} alt={img.alt ?? `${loc.suburb} local photograph`} title={img.credit} onError={() => setFailed(true)} width={1536} height={1024}
    {...(priority ? { fetchPriority: "high" as const, loading: "eager" as const } : { loading: "lazy" as const })} decoding="async" className={className} />;
}

export function LocationDetail({ loc, all }: { loc: LocationPage; all: LocationPage[] }) {
  const nearby = loc.nearby.map((s) => all.find((l) => l.slug === s)).filter((l): l is LocationPage => !!l && l.slug !== loc.slug);
  const more = nearby.length ? nearby : all.filter((l) => l.slug !== loc.slug && l.region === loc.region).slice(0, 3);
  const cars = [collection[0], collection[2], collection[4], collection[5]].filter((c) => !!c);
  return <main id="top" className="overflow-x-clip font-sans text-foreground antialiased"><Header />
    <section className="relative overflow-hidden border-b border-border bg-[linear-gradient(180deg,var(--secondary),var(--background))] px-5 pb-14 pt-32 md:px-9 md:pb-20 lg:pt-40">
      <RiverMotion className="absolute inset-x-0 bottom-0 h-32" />
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm text-muted-foreground"><Link to="/" className="hover:text-primary">Home</Link><span aria-hidden="true">/</span><Link to="/locations" className="hover:text-primary">Areas we serve</Link><span aria-hidden="true">/</span><span className="text-foreground">{loc.suburb}</span></nav>
          <p className="mt-8 inline-flex max-w-full items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary"><MapPin className="size-4 shrink-0" /><span className="truncate">{loc.region ? `${loc.region} · ` : ""}{loc.postcode || "Chauffeur service"}</span></p>
          <h1 className="mt-6 text-[2.5rem] font-medium leading-[1.05] sm:text-6xl lg:text-7xl">{loc.suburb}<span className="block text-[0.55em] leading-tight text-muted-foreground">chauffeur service</span></h1>
          {loc.headline && <p className="mt-5 font-serif-italic text-3xl leading-tight text-primary md:text-4xl">{loc.headline}</p>}
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">{loc.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-14 gap-4 rounded-full px-7 text-base"><Link to="/booking">Request your journey<ArrowUpRight /></Link></Button>
            <Button asChild size="lg" variant="outline" className="h-14 gap-4 rounded-full px-7 text-base"><Link to="/pricing">Estimate a fare<ArrowUpRight /></Link></Button>
          </div>
        </div>
        <div className="relative min-w-0">
          <div className="overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-soft"><HeroImage key={loc.slug} loc={loc} priority sizes="(min-width:1024px) 52vw, 100vw" className="aspect-[4/3] w-full object-cover" /></div>
          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-background/80 p-4 backdrop-blur-md sm:left-6 sm:right-auto sm:max-w-sm">
            <div className="min-w-0"><p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Serving</p><p className="truncate text-lg font-medium">{loc.suburb}{loc.postcode ? ` ${loc.postcode}` : ""}</p></div>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><MapPin className="size-5" /></span>
          </div>
        </div>
      </div>
    </section>

    <section className="border-b border-border px-5 py-8 md:px-9"><div className="mx-auto grid max-w-[1400px] gap-6 sm:grid-cols-2 lg:grid-cols-4">{promises.map(({ icon: Icon, title, text }) => <div key={title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4"><span className="grid size-11 place-items-center rounded-full bg-primary/10 text-primary"><Icon className="size-5" /></span><div className="min-w-0"><p className="text-base font-medium">{title}</p><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p></div></div>)}</div></section>

    {loc.highlights.length > 0 && <section className="px-5 py-16 md:px-9 md:py-24"><div className="mx-auto max-w-[1400px]">
      <Reveal><div className="grid gap-6 lg:grid-cols-2 lg:items-end"><h2 className="text-4xl font-medium leading-tight md:text-5xl">Journeys from <span className="font-serif-italic text-primary">{loc.suburb}.</span></h2><p className="text-lg leading-relaxed text-muted-foreground">The reasons people in {loc.suburb} book a private chauffeur, each arranged around your own itinerary.</p></div></Reveal>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{loc.highlights.map((h, i) => { const Icon = highlightIcons[i % highlightIcons.length] ?? Sparkles; return <Reveal key={h.title} delay={i * 80}><article className="group h-full rounded-2xl border border-border bg-card p-6 transition-all duration-500 hover:-translate-y-1 hover:border-primary/40 hover:shadow-soft"><span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary transition-colors duration-500 group-hover:bg-primary group-hover:text-primary-foreground"><Icon className="size-5" /></span><h3 className="mt-6 text-xl font-medium">{h.title}</h3><p className="mt-3 text-base leading-relaxed text-muted-foreground">{h.text}</p></article></Reveal>; })}</div>
    </div></section>}

    <section className="border-y border-border bg-secondary/40 px-5 py-16 md:px-9 md:py-24"><div className="mx-auto grid max-w-[1300px] gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <Reveal><div className="blog-prose max-w-2xl" dangerouslySetInnerHTML={{ __html: loc.content }} /></Reveal>
      <aside className="h-fit lg:sticky lg:top-32"><div className="rounded-2xl border border-border bg-card p-7 shadow-soft"><p className="text-sm font-medium text-primary">Plan your journey</p><h2 className="mt-3 text-3xl font-medium leading-tight">Travelling from <span className="font-serif-italic text-primary">{loc.suburb}?</span></h2><ul className="mt-6 space-y-3 text-base text-muted-foreground">{["Share pickup, destination and time", "Choose your vehicle, model and colour", "Our team confirms fare and availability"].map((t) => <li key={t} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3"><span className="mt-2 size-2 rounded-full bg-primary" />{t}</li>)}</ul><Button asChild className="mt-7 h-12 w-full gap-4 rounded-full text-base"><Link to="/booking">Start a booking request<ArrowUpRight /></Link></Button><Link to="/hourly-hire" className="mt-4 block text-center text-sm text-primary hover:underline">Need a chauffeur by the hour?</Link></div></aside>
    </div></section>

    <section className="px-5 py-16 md:px-9 md:py-20"><div className="mx-auto max-w-[1400px]"><div className="flex flex-wrap items-end justify-between gap-4"><h2 className="text-3xl font-medium md:text-4xl">Vehicles for <span className="font-serif-italic text-primary">{loc.suburb} journeys.</span></h2><Link to="/fleet" className="inline-flex items-center gap-2 text-base text-primary">The full fleet<ArrowUpRight className="size-4" /></Link></div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{cars.map((car, i) => <Reveal key={car.model} delay={i * 70}><article className="fleet-card h-full rounded-2xl border border-border bg-card p-4"><img src={car.image} alt={`${car.brand} ${car.model}`} loading="lazy" decoding="async" width={1400} height={900} className="aspect-[16/10] w-full object-contain" /><p className="mt-3 text-sm text-primary">{car.brand}</p><h3 className="mt-1 text-xl font-medium">{car.model}</h3><p className="mt-2 text-sm text-muted-foreground">{car.note}</p></article></Reveal>)}</div>
      <p className="mt-5 text-sm text-muted-foreground">Model references only. Exact vehicle and availability are confirmed by our team.</p></div></section>

    {loc.faqs.length > 0 && <section className="border-y border-border px-5 py-16 md:px-9"><div className="mx-auto grid max-w-[1300px] gap-10 lg:grid-cols-[.7fr_1.3fr]"><h2 className="text-4xl font-medium leading-tight">{loc.suburb}<br /><span className="font-serif-italic text-primary">questions.</span></h2><div>{loc.faqs.map((f) => <details key={f.q} className="group border-b border-border py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-lg font-medium md:text-xl">{f.q}<ChevronDown className="size-5 shrink-0 text-primary transition-transform group-open:rotate-180" /></summary><p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">{f.a}</p></details>)}</div></div></section>}

    {more.length > 0 && <section className="px-5 py-16 md:px-9 md:py-20"><div className="mx-auto max-w-[1400px]"><div className="flex flex-wrap items-end justify-between gap-4"><h2 className="text-3xl font-medium md:text-4xl">Nearby <span className="font-serif-italic text-primary">areas.</span></h2><Link to="/locations" className="inline-flex items-center gap-2 text-base text-primary">All areas we serve<ArrowUpRight className="size-4" /></Link></div>
      <div className="mt-8 grid gap-6 md:grid-cols-3">{more.map((l) => <LocationCard key={l.slug} loc={l} />)}</div></div></section>}
    <Footer />
  </main>;
}

export function LocationCard({ loc }: { loc: LocationPage }) {
  return <Link to="/locations/$slug" params={{ slug: loc.slug }} className="group block overflow-hidden rounded-2xl border border-border bg-card transition-all duration-500 hover:-translate-y-1 hover:shadow-soft">
    <div className="overflow-hidden"><HeroImage loc={loc} sizes="(min-width:768px) 33vw, 100vw" className="aspect-[3/2] w-full object-cover transition-transform duration-700 group-hover:scale-105" /></div>
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-5"><div className="min-w-0"><p className="truncate text-sm text-primary">{loc.region}{loc.postcode ? ` · ${loc.postcode}` : ""}</p><h3 className="mt-1 truncate text-2xl font-medium">{loc.suburb}</h3></div><span className="grid size-10 place-items-center rounded-full border border-border text-primary transition-all duration-500 group-hover:rotate-45 group-hover:bg-primary group-hover:text-primary-foreground"><ArrowUpRight className="size-5" /></span></div>
  </Link>;
}

export function LocationsIndex({ all }: { all: LocationPage[] }) {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("");
  const visible = all.filter(l => (!region || l.region === region) && `${l.suburb} ${l.region}`.toLowerCase().includes(search.toLowerCase().trim()));
  return <main id="top" className="overflow-x-clip font-sans text-foreground antialiased"><Header />
    <section className="relative overflow-hidden border-b border-border bg-[linear-gradient(180deg,var(--secondary),var(--background))] px-5 pb-16 pt-36 md:px-9 lg:pt-44">
      <RiverMotion className="absolute inset-x-0 bottom-0 h-32" />
      <div className="relative mx-auto max-w-[1400px]"><p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary"><MapPin className="size-4" />Areas we serve</p>
        <h1 className="mt-6 max-w-4xl text-[2.5rem] font-medium leading-[1.05] sm:text-6xl lg:text-7xl">Chauffeur service, <span className="font-serif-italic text-primary">wherever you start.</span></h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">Explore the suburbs and towns where Yarra Executive Cars arranges private chauffeured travel, from the coast to the city. Not listed? Our service reaches further, so send us your journey.</p>
        <div className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-[minmax(0,1fr)_200px]"><input type="search" aria-label="Search areas" placeholder="Find your suburb" value={search} onChange={e => setSearch(e.target.value)} className="h-12 min-w-0 rounded-lg border border-border bg-card px-4 text-base outline-none focus:border-primary" /><select aria-label="Filter by area" value={region} onChange={e => setRegion(e.target.value)} className="h-12 min-w-0 rounded-lg border border-border bg-card px-4 text-base"><option value="">All areas</option>{[...new Set(all.map(l => l.region).filter(Boolean))].sort().map(r => <option key={r} value={r}>{r}</option>)}</select></div>
      </div>
    </section>
    <section className="px-5 py-16 md:px-9 md:py-20"><div className="mx-auto max-w-[1400px]"><h2 className="text-3xl font-medium md:text-4xl">Suburbs and towns <span className="font-serif-italic text-primary">we serve.</span></h2>{!visible.length && <p role="status" className="mt-8 text-muted-foreground">No areas match your search.</p>}<div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{visible.map((l) => <LocationCard key={l.slug} loc={l} />)}</div></div></section>
    <Footer />
  </main>;
}
