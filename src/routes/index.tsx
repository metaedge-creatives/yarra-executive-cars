import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Phone, ArrowRight, Menu, X, Mail, ChevronDown, MapPin, Calendar, Clock } from "lucide-react";
import heroCar from "@/assets/hero-car-light.jpg";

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
            <span className="font-display text-2xl font-light tracking-[0.5em] text-accent">ELITE</span>
            <span className="mt-1 block text-[9px] tracking-[0.6em] text-primary">CHAUFFEURS</span>
          </a>
          <nav className="hidden items-center gap-9 lg:flex">
            {nav.map((n) => (
              <div key={n.label} className="group relative">
                <a href="#" className="flex items-center gap-1 py-2 text-[12px] font-medium uppercase font-normal tracking-[0.25em] text-accent transition-colors hover:text-primary">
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
        <div className="relative h-[calc(100vh-80px)] min-h-[560px] w-full">
          <img src={heroCar} alt="Luxury Rolls-Royce chauffeur car" width={1920} height={1088} className="absolute inset-0 h-full w-full object-cover object-[60%_center]" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background/60" />
          <h1 className="pointer-events-none absolute inset-0 font-display font-normal leading-none tracking-[-0.02em] text-foreground">
            <span className="absolute left-[3%] top-[14%] text-[17vw] lg:text-[13vw]">Private</span>
            <span className="absolute bottom-[6%] right-[3%] text-[17vw] italic text-gold-gradient lg:text-[13vw]">Chauffeur</span>
          </h1>
          <div className="absolute bottom-[10%] left-[4%] max-w-xs max-md:hidden">
            <p className="text-[11px] font-medium uppercase tracking-[0.45em] text-primary">Premium · Discreet · 24/7</p>
          </div>

          <div id="book" className="absolute right-[4%] top-[8%] z-10 w-[340px] border border-border bg-card/85 p-7 shadow-luxe backdrop-blur-md max-lg:hidden">
            <p className="text-[10px] font-medium uppercase tracking-[0.4em] text-primary">Reserve</p>
            <h2 className="mt-2 font-display text-3xl italic text-foreground">Get a Quote</h2>
            <form className="mt-5 space-y-4">
              {[
                { icon: MapPin, label: "Pick-up", ph: "Enter location" },
                { icon: MapPin, label: "Drop-off", ph: "Enter destination" },
              ].map((f) => (
                <label key={f.label} className="block border-b border-border pb-2">
                  <span className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.3em] text-accent"><f.icon className="h-3 w-3" />{f.label}</span>
                  <input placeholder={f.ph} className="mt-1 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/70" />
                </label>
              ))}
              <div className="grid grid-cols-2 gap-4">
                {[{ icon: Calendar, label: "Date", type: "date" }, { icon: Clock, label: "Time", type: "time" }].map((f) => (
                  <label key={f.label} className="block border-b border-border pb-2">
                    <span className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.3em] text-accent"><f.icon className="h-3 w-3" />{f.label}</span>
                    <input type={f.type} className="mt-1 w-full bg-transparent text-sm text-foreground outline-none" />
                  </label>
                ))}
              </div>
              <button type="button" className="group mt-2 flex w-full items-center justify-center gap-3 bg-gold-gradient py-4 text-[11px] font-medium uppercase tracking-[0.3em] text-primary-foreground transition-opacity hover:opacity-90">
                Get Quote <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
