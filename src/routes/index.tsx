import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Phone, ArrowRight, Menu, X, Mail, ChevronDown, MapPin, Calendar, Clock, Star } from "lucide-react";
import heroCar from "@/assets/hero-car.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Elite Chauffeurs | Premium Private Chauffeur Service" },
      { name: "description", content: "Premium private chauffeur service — airport transfers, corporate travel, weddings and special occasions in luxury vehicles." },
      { property: "og:title", content: "Elite Chauffeurs | Premium Private Chauffeur Service" },
      { property: "og:description", content: "Arrive in elegance with our premium private chauffeur service." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const nav = [
  { label: "Home" },
  { label: "Services", sub: ["Airport Transfers", "Corporate Travel", "Weddings", "Special Events", "Hourly Hire"] },
  { label: "Fleet", sub: ["Mercedes S-Class", "BMW 7 Series", "Mercedes V-Class", "Range Rover"] },
  { label: "About" },
  { label: "Contact" },
];

function Index() {
  const [open, setOpen] = useState(false);
  return (
    <main className="font-sans text-foreground">
      {/* Top bar */}
      <div className="hidden bg-accent text-accent-foreground md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-10 py-2.5 text-[11px] tracking-[0.18em]">
          <div className="flex gap-8">
            <span className="flex items-center gap-2"><Phone className="h-3 w-3 text-primary" /> +00 000 000 000</span>
            <span className="flex items-center gap-2"><Mail className="h-3 w-3 text-primary" /> bookings@elitechauffeurs.com</span>
          </div>
          <span className="uppercase text-accent-foreground/70">Available 24 hours · 7 days</span>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-10">
          <a href="#" className="leading-none">
            <span className="font-display text-3xl font-medium tracking-[0.28em] text-accent">ELITE</span>
            <span className="mt-1 block text-[9px] tracking-[0.6em] text-primary">CHAUFFEURS</span>
          </a>
          <nav className="hidden items-center gap-9 lg:flex">
            {nav.map((n) => (
              <div key={n.label} className="group relative">
                <a href="#" className="flex items-center gap-1 py-2 text-[12px] font-medium uppercase tracking-[0.22em] text-accent transition-colors hover:text-primary">
                  {n.label}{n.sub && <ChevronDown className="h-3 w-3 transition-transform group-hover:rotate-180" />}
                </a>
                <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-primary transition-all duration-300 group-hover:w-full" />
                {n.sub && (
                  <div className="invisible absolute left-1/2 top-full w-60 -translate-x-1/2 translate-y-2 pt-4 opacity-0 transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    <div className="border border-border bg-card p-2 shadow-luxe">
                      {n.sub.map((s) => (
                        <a key={s} href="#" className="block px-4 py-3 text-[13px] text-foreground/80 transition-colors hover:bg-secondary hover:text-primary">{s}</a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>
          <a href="#book" className="hidden items-center gap-2 bg-accent px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent-foreground transition-colors hover:bg-primary lg:flex">
            Book Now <ArrowRight className="h-3.5 w-3.5" />
          </a>
          <button aria-label="Menu" onClick={() => setOpen(!open)} className="text-accent lg:hidden">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        {open && (
          <div className="border-t border-border bg-background px-6 py-4 lg:hidden">
            {nav.map((n) => (
              <a key={n.label} href="#" className="block border-b border-border py-3 text-xs uppercase tracking-[0.25em] text-accent">{n.label}</a>
            ))}
            <a href="#book" className="mt-4 block bg-accent py-3 text-center text-xs uppercase tracking-[0.25em] text-accent-foreground">Book Now</a>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-background">
        <div className="pointer-events-none absolute right-0 top-0 h-full w-[55%] bg-secondary max-lg:hidden" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:px-10 lg:grid-cols-[1fr_1.15fr] lg:py-24">
          <div>
            <p className="mb-7 flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.45em] text-primary">
              <span className="h-px w-12 bg-primary" /> Premium Chauffeur Service
            </p>
            <h1 className="font-display font-light leading-[0.92] text-accent">
              <span className="block text-6xl md:text-7xl xl:text-[7.5rem]">Private</span>
              <span className="block pl-[10%] text-6xl italic text-gold-gradient md:text-7xl xl:text-[7.5rem]">Chauffeur</span>
            </h1>
            <p className="mt-8 max-w-md text-[15px] leading-[1.9] text-muted-foreground">
              Discreet, punctual and impeccably presented. Experience travel the way it was meant to be — refined, effortless and entirely yours.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <a href="#book" className="group inline-flex items-center gap-3 bg-primary px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-primary-foreground shadow-luxe transition-colors hover:bg-accent">
                Book a Ride <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
              <a href="#" className="inline-flex items-center border border-accent/30 px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-accent transition-colors hover:border-primary hover:text-primary">
                Explore Fleet
              </a>
            </div>
            <div className="mt-12 flex items-center gap-4">
              <div className="flex text-primary">{[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
              <p className="text-xs tracking-wide text-muted-foreground"><span className="font-semibold text-accent">4.9 / 5</span> from 2,000+ verified reviews</p>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-6 -top-6 h-full w-full border border-primary/50 max-md:hidden" />
            <div className="relative overflow-hidden shadow-luxe">
              <img src={heroCar} alt="Luxury chauffeur sedan" width={1920} height={1088} className="aspect-[4/3] w-full object-cover object-[70%_center]" />
            </div>
            <div className="absolute -bottom-8 left-6 bg-card px-7 py-5 shadow-luxe md:-left-10">
              <div className="font-display text-4xl text-primary">15<span className="text-2xl">+</span></div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Years of Excellence</div>
            </div>
          </div>
        </div>

        {/* Booking strip */}
        <div id="book" className="relative mx-auto max-w-7xl px-6 pb-20 md:px-10">
          <form className="grid gap-px border border-border bg-border shadow-luxe md:grid-cols-[1fr_1fr_1fr_1fr_auto]">
            {[
              { icon: MapPin, label: "Pick-up", ph: "Enter location" },
              { icon: MapPin, label: "Drop-off", ph: "Enter destination" },
              { icon: Calendar, label: "Date", ph: "Select date", type: "date" },
              { icon: Clock, label: "Time", ph: "Select time", type: "time" },
            ].map((f) => (
              <label key={f.label} className="flex flex-col gap-1.5 bg-card px-6 py-5">
                <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-primary"><f.icon className="h-3 w-3" />{f.label}</span>
                <input type={f.type ?? "text"} placeholder={f.ph} className="bg-transparent text-sm text-accent outline-none placeholder:text-muted-foreground/70" />
              </label>
            ))}
            <button type="button" className="bg-accent px-10 py-5 text-[11px] font-semibold uppercase tracking-[0.25em] text-accent-foreground transition-colors hover:bg-primary">Get Quote</button>
          </form>
        </div>
      </section>
    </main>
  );
}
