import { useState, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Calendar, CheckCircle2, Clock, MapPin, Star, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { CountUp } from "./Reveal";
import { img } from "./data";

function Words({ text, start = 0, className }: { text: string; start?: number; className?: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <span className={cn("animate-word", className)} style={{ animationDelay: `${start + i * 90}ms` }}>
            {w}&nbsp;
          </span>
        </span>
      ))}
    </>
  );
}

export function Hero() {
  const [mode, setMode] = useState<"transfer" | "hourly">("transfer");
  const [sent, setSent] = useState(false);

  return (
    <section id="top" className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-hero-glow" />
      <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] animate-float-slow rounded-full bg-gold-glow/30 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 bottom-0 h-[380px] w-[380px] animate-float rounded-full bg-champagne/70 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-10 md:px-8 lg:grid-cols-[1fr_1.05fr] lg:pb-28 lg:pt-14">
        {/* Copy */}
        <div>
          <p className="animate-rise flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.34em] text-accent" style={{ animationDelay: "100ms" }}>
            <span className="h-px w-10 bg-gold-gradient" /> Private chauffeurs since 2005
          </p>
          <h1 className="mt-7 text-[44px] font-medium leading-[1.02] tracking-[-0.035em] text-foreground sm:text-6xl xl:text-[78px]">
            <Words text="Arrive in" start={200} />
            <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
              <span className="animate-word pr-3" style={{ animationDelay: "380ms" }}><span className="font-serif-italic text-gold-gradient text-[1.12em]">timeless</span></span>
            </span>
            <br className="hidden sm:block" />
            <Words text="elegance," start={470} />
            <Words text="every time." start={560} className="text-foreground/90" />
          </h1>
          <p className="animate-rise mt-7 max-w-lg text-[17px] leading-relaxed text-muted-foreground" style={{ animationDelay: "800ms" }}>
            Immaculate late-model vehicles and career chauffeurs for boardroom mornings, airport landings and evenings that deserve a quiet, effortless entrance.
          </p>
          <div className="animate-rise mt-9 flex flex-wrap items-center gap-4" style={{ animationDelay: "950ms" }}>
            <a href="#book" className="group flex items-center gap-3 rounded-full bg-gold-gradient py-2 pl-8 pr-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-primary-foreground shadow-gold transition-[background-position,transform] duration-700 hover:-translate-y-0.5 hover:bg-[position:100%_center]">
              Request a quote
              <span className="grid h-10 w-10 place-items-center rounded-full bg-espresso text-primary transition-transform duration-500 group-hover:rotate-45"><ArrowUpRight className="h-4 w-4" /></span>
            </a>
            <a href="#fleet" className="group flex items-center gap-2 rounded-full border border-border bg-card/70 px-8 py-[18px] text-[12px] font-semibold uppercase tracking-[0.2em] text-foreground backdrop-blur transition-all hover:border-primary hover:bg-card">
              Explore fleet <ArrowRight className="h-4 w-4 text-accent transition-transform group-hover:translate-x-1" />
            </a>
          </div>

          <div className="animate-rise mt-12 grid max-w-lg grid-cols-3 border-t border-border pt-8" style={{ animationDelay: "1100ms" }}>
            {[
              { n: 20, s: "+", l: "Years chauffeuring" },
              { n: 24, s: "/7", l: "Dispatch & support" },
              { n: 100, s: "%", l: "Fixed quoted fares" },
            ].map((s, i) => (
              <div key={s.l} className={cn(i > 0 && "border-l border-border pl-6")}>
                <p className="text-3xl font-medium tracking-tight text-foreground md:text-4xl"><CountUp to={s.n} suffix={s.s} /></p>
                <p className="mt-2 text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted-foreground">{s.l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Visual + quote form */}
        <div className="relative lg:pl-10">
          <div className="animate-rise relative ml-auto overflow-hidden rounded-[2.25rem] shadow-luxe lg:w-[82%]" style={{ animationDelay: "300ms" }}>
            <img src={img.heroChauffeur} alt="Chauffeur opening the rear door of a black Mercedes for a client" width={1200} height={1504} className="h-[520px] w-full animate-kenburns object-cover md:h-[640px]" />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso/40 via-transparent to-transparent" />
            <div className="absolute right-5 top-5 animate-float rounded-2xl border border-espresso-foreground/15 bg-espresso/80 px-5 py-4 text-espresso-foreground backdrop-blur-md">
              <div className="flex gap-1 text-primary">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}</div>
              <p className="mt-2 text-[10.5px] uppercase tracking-[0.22em]">Rated 4.9 by our clients</p>
            </div>
          </div>

          <div className="animate-rise absolute -left-2 top-10 z-10 hidden lg:block" style={{ animationDelay: "1300ms" }}>
          <div className="flex animate-float-slow items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4 shadow-luxe">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-gradient text-primary-foreground"><CheckCircle2 className="h-5 w-5" /></span>
            <span>
              <span className="block text-sm font-semibold">Chauffeur confirmed</span>
              <span className="block text-xs text-muted-foreground">Details sent before every journey</span>
            </span>
          </div>
          </div>

          {/* Get a Quote */}
          <div id="book" className="animate-rise relative z-10 mx-auto -mt-24 w-[92%] max-w-[380px] scroll-mt-28 rounded-[1.75rem] border border-border bg-card/90 p-6 shadow-luxe backdrop-blur-xl lg:absolute lg:-bottom-10 lg:left-0 lg:mt-0 lg:w-[350px]" style={{ animationDelay: "650ms" }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-accent">Reserve</p>
                <h2 className="mt-1 text-2xl font-medium tracking-tight">Get a <span className="font-serif-italic text-gold-gradient text-[1.15em]">quote</span></h2>
              </div>
              <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" /></span>
            </div>
            <div className="mt-4 grid grid-cols-2 rounded-full bg-secondary p-1 text-[11px] font-semibold uppercase tracking-[0.14em]">
              {(["transfer", "hourly"] as const).map((m) => (
                <button key={m} type="button" onClick={() => setMode(m)} className={cn("rounded-full py-2 transition-all", mode === m ? "bg-card text-foreground shadow-soft" : "text-muted-foreground")}>
                  {m === "transfer" ? "Transfer" : "By the hour"}
                </button>
              ))}
            </div>
            {sent ? (
              <div className="mt-6 rounded-2xl bg-secondary p-5 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-accent" />
                <p className="mt-3 font-semibold">Thank you</p>
                <p className="mt-1 text-sm text-muted-foreground">Our team will call you shortly with a fixed price.</p>
              </div>
            ) : (
              <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                <Field icon={MapPin} label="Pick-up"><input required placeholder="Address, hotel or airport" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/70" /></Field>
                {mode === "transfer" ? (
                  <Field icon={MapPin} label="Drop-off"><input required placeholder="Destination" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/70" /></Field>
                ) : (
                  <Field icon={Clock} label="Hours"><select className="w-full bg-transparent text-sm outline-none">{[2, 3, 4, 6, 8, 10, 12].map((h) => <option key={h}>{h} hours</option>)}</select></Field>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <Field icon={Calendar} label="Date"><input required type="date" className="w-full bg-transparent text-sm outline-none" /></Field>
                  <Field icon={Users} label="Guests"><select className="w-full bg-transparent text-sm outline-none">{[1, 2, 3, 4, 5, 6, 7].map((h) => <option key={h}>{h}</option>)}</select></Field>
                </div>
                <button type="submit" className="group mt-1 flex w-full items-center justify-center gap-3 rounded-full bg-espresso py-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-espresso-foreground transition-all hover:bg-accent">
                  Get my fixed price <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-1 group-hover:text-espresso-foreground" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Field({ icon: Icon, label, children }: { icon: typeof MapPin; label: string; children: ReactNode }) {
  return (
    <label className="block rounded-2xl border border-border bg-background/60 px-4 py-2.5 transition-colors focus-within:border-primary focus-within:bg-card">
      <span className="flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.24em] text-accent"><Icon className="h-3 w-3" />{label}</span>
      <span className="mt-0.5 block">{children}</span>
    </label>
  );
}
