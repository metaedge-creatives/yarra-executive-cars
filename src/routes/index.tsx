import { createFileRoute } from "@tanstack/react-router";
import { Phone, ArrowRight, Menu } from "lucide-react";
import heroCar from "@/assets/hero-car.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Private Chauffeur | Premium Luxury Car Service" },
      { name: "description", content: "Arrive in elegance with our premium private chauffeur service — airport transfers, corporate travel and special occasions." },
      { property: "og:title", content: "Private Chauffeur | Premium Luxury Car Service" },
      { property: "og:description", content: "Arrive in elegance with our premium private chauffeur service." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const nav = ["Home", "Fleet", "Services", "About", "Contact"];

function Index() {
  return (
    <main className="font-sans">
      <section className="relative min-h-screen overflow-hidden bg-background">
        <img src={heroCar} alt="Luxury chauffeur sedan" width={1920} height={1088}
          className="absolute inset-0 h-full w-full object-cover object-[70%_center]" />
        <div className="absolute inset-0 bg-hero-fade" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />

        <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-10">
          <div className="leading-none">
            <span className="font-display text-2xl tracking-[0.3em] text-gold-gradient">ELITE</span>
            <span className="block text-[10px] tracking-[0.5em] text-muted-foreground">CHAUFFEURS</span>
          </div>
          <nav className="hidden gap-10 text-xs uppercase tracking-[0.25em] text-foreground/80 md:flex">
            {nav.map((n) => (
              <a key={n} href="#" className="transition-colors hover:text-primary">{n}</a>
            ))}
          </nav>
          <a href="tel:+000" className="hidden items-center gap-2 border border-primary/60 px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-primary transition-colors hover:bg-primary hover:text-primary-foreground md:flex">
            <Phone className="h-3.5 w-3.5" /> Call Us
          </a>
          <Menu className="h-6 w-6 text-primary md:hidden" />
        </header>

        <div className="relative z-10 mx-auto flex min-h-[calc(100vh-96px)] max-w-7xl flex-col justify-center px-6 pb-24 md:px-10">
          <p className="mb-6 flex items-center gap-3 text-xs uppercase tracking-[0.4em] text-primary">
            <span className="h-px w-10 bg-primary" /> Premium Chauffeur Service
          </p>
          <h1 className="font-display font-light leading-[0.9] text-foreground">
            <span className="block text-6xl md:text-8xl lg:text-[9rem]">Private</span>
            <span className="block pl-[8%] text-6xl italic text-gold-gradient md:text-8xl lg:text-[9rem]">Chauffeur</span>
          </h1>
          <p className="mt-8 max-w-md text-sm leading-relaxed text-muted-foreground md:text-base">
            Discreet, punctual and impeccably presented. Experience travel the way it was meant to be — in absolute comfort.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <a href="#" className="group inline-flex items-center gap-3 bg-primary px-8 py-4 text-xs font-semibold uppercase tracking-[0.25em] text-primary-foreground transition-colors hover:bg-gold-glow">
              Book a Ride <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a href="#" className="inline-flex items-center border border-foreground/30 px-8 py-4 text-xs uppercase tracking-[0.25em] text-foreground transition-colors hover:border-primary hover:text-primary">
              View Fleet
            </a>
          </div>

          <div className="mt-16 flex gap-12 border-t border-border pt-8">
            {[["10k+", "Happy Clients"], ["75+", "Luxury Vehicles"], ["24/7", "Availability"]].map(([v, l]) => (
              <div key={l}>
                <div className="font-display text-3xl text-primary md:text-4xl">{v}</div>
                <div className="mt-1 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
