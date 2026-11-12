import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Award, BadgeCheck, Briefcase, Clock, Phone, Plane, Quote, ShieldCheck, Star, UserCheck, Users, Wallet } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { CountUp, Eyebrow, Reveal } from "./Reveal";
import { contact, faqs, fleet, img, services, testimonials } from "./data";

const H2 = ({ a, b, c = "", center = false }: { a: string; b: string; c?: string; center?: boolean }) => (
  <h2 className={cn("mt-5 text-4xl font-medium leading-[1.05] tracking-[-0.03em] md:text-[54px]", center && "text-center")}>
    {a} <span className="font-serif-italic text-gold-gradient text-[1.12em]">{b}</span> {c}
  </h2>
);

export function TrustStrip() {
  const items = [
    { icon: Clock, t: "24/7 Service", d: "Always on, day or night" },
    { icon: ShieldCheck, t: "Fully Insured", d: "Accredited & compliant" },
    { icon: UserCheck, t: "Career Chauffeurs", d: "Vetted professionals" },
    { icon: Award, t: "Fixed Rates", d: "Quoted up front" },
    { icon: Plane, t: "Flight Tracking", d: "We watch every landing" },
  ];
  const row = [...items, ...items];
  return (
    <section className="relative overflow-hidden border-y border-border bg-champagne/60 py-7">
      <div className="flex w-max animate-marquee gap-16 pr-16">
        {row.map((it, i) => (
          <div key={i} className="flex shrink-0 items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-full border border-primary/50 bg-card text-accent"><it.icon className="h-5 w-5" /></span>
            <span>
              <span className="block text-[13px] font-semibold uppercase tracking-[0.2em]">{it.t}</span>
              <span className="block text-sm text-muted-foreground">{it.d}</span>
            </span>
            <span className="ml-12 h-1.5 w-1.5 rotate-45 bg-primary" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function About() {
  const feats = [
    { icon: Wallet, t: "Fixed, honest fares", d: "Quoted up front, no meters and no surge pricing." },
    { icon: Plane, t: "Flight tracking", d: "We watch your flight and adjust pick-up automatically." },
    { icon: BadgeCheck, t: "Vetted chauffeurs", d: "Professionally presented, discreet and route-perfect." },
    { icon: Clock, t: "24/7 availability", d: "Book any hour — a real person always answers." },
  ];
  return (
    <section id="about" className="relative scroll-mt-24 py-28 md:py-36">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 md:px-8 lg:grid-cols-2">
        <Reveal className="relative h-[560px]">
          <div className="absolute left-0 top-0 h-[85%] w-[68%] overflow-hidden rounded-[2rem] shadow-luxe">
            <img src={img.interior} alt="Client relaxing in a luxury rear cabin" loading="lazy" className="h-full w-full object-cover transition-transform duration-[2s] hover:scale-110" />
          </div>
          <div className="absolute bottom-0 right-0 h-[60%] w-[52%] overflow-hidden rounded-[2rem] border-[6px] border-background shadow-luxe">
            <img src={img.luggage} alt="Chauffeur loading luggage" loading="lazy" className="h-full w-full object-cover transition-transform duration-[2s] hover:scale-110" />
          </div>
          <div className="absolute right-6 top-8 grid h-32 w-32 place-items-center">
            <svg viewBox="0 0 100 100" className="absolute inset-0 animate-spin-slow text-accent">
              <defs><path id="circ" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
              <text fontSize="8.5" letterSpacing="3.2" fill="currentColor" fontWeight="600"><textPath href="#circ">ELITE · CHAUFFEURS ON DUTY · NOW ·</textPath></text>
            </svg>
            <span className="grid h-14 w-14 place-items-center rounded-full bg-gold-gradient text-primary-foreground shadow-gold"><ArrowUpRight className="h-5 w-5" /></span>
          </div>
        </Reveal>
        <div>
          <Reveal><Eyebrow>Welcome to Elite</Eyebrow></Reveal>
          <Reveal delay={100}><H2 a="A quieter kind of" b="luxury" /></Reveal>
          <Reveal delay={200}>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-muted-foreground">
              Elite is a private chauffeur service built for people whose time matters — corporate travellers, airport arrivals, events and private clients. Every journey is handled by an experienced chauffeur in an immaculate late-model vehicle.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {feats.map((f, i) => (
              <Reveal key={f.t} delay={250 + i * 90} className="group rounded-3xl border border-border bg-card p-6 transition-all duration-500 hover:-translate-y-1 hover:border-primary/60 hover:shadow-luxe">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-secondary text-accent transition-colors group-hover:bg-gold-gradient group-hover:text-primary-foreground"><f.icon className="h-5 w-5" /></span>
                <h3 className="mt-5 text-lg font-semibold tracking-tight">{f.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.d}</p>
              </Reveal>
            ))}
          </div>
          <Reveal delay={600} className="mt-10 flex flex-wrap items-center gap-6">
            <a href="#book" className="group flex items-center gap-3 rounded-full bg-espresso py-2 pl-7 pr-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-espresso-foreground transition-colors hover:bg-accent">
              Plan your journey <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-gradient text-primary-foreground transition-transform duration-500 group-hover:rotate-45"><ArrowUpRight className="h-4 w-4" /></span>
            </a>
            <a href={`tel:${contact.phone}`} className="flex items-center gap-3 text-sm font-semibold"><span className="grid h-10 w-10 place-items-center rounded-full border border-border text-accent"><Phone className="h-4 w-4" /></span>{contact.phone}</a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Services() {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (d: number) => track.current?.scrollBy({ left: d * 400, behavior: "smooth" });
  return (
    <section id="services" className="relative scroll-mt-24 overflow-hidden bg-secondary/60 py-28 md:py-36">
      <div className="mx-auto max-w-7xl px-6 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-2xl">
            <Reveal><Eyebrow>What we do</Eyebrow></Reveal>
            <Reveal delay={100}><H2 a="All our chauffeur services," b="one standard" c="of care" /></Reveal>
            <Reveal delay={200}><p className="mt-5 text-[17px] text-muted-foreground">Slide across to find the journey that fits your day. Every service is quoted at a fixed price and driven by a career chauffeur.</p></Reveal>
          </div>
          <Reveal delay={300} className="flex gap-3">
            <button aria-label="Previous" onClick={() => scroll(-1)} className="grid h-14 w-14 place-items-center rounded-full border border-border bg-card transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground"><ArrowLeft className="h-5 w-5" /></button>
            <button aria-label="Next" onClick={() => scroll(1)} className="grid h-14 w-14 place-items-center rounded-full bg-gold-gradient text-primary-foreground shadow-gold transition-transform hover:scale-105"><ArrowRight className="h-5 w-5" /></button>
          </Reveal>
        </div>
      </div>
      <div ref={track} className="no-scrollbar mt-14 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-6 md:px-[max(2rem,calc((100vw_-_80rem)/2_+_2rem))]">
        {services.map((s, i) => (
          <Reveal key={s.title} delay={i < 4 ? i * 100 : 0} className="group relative h-[480px] w-[300px] shrink-0 snap-start overflow-hidden rounded-[2rem] shadow-soft md:w-[360px]">
            <img src={s.image} alt={s.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso/90 via-espresso/25 to-transparent transition-opacity duration-500 group-hover:from-espresso/95" />
            <span className="absolute left-6 top-6 rounded-full border border-espresso-foreground/30 bg-espresso/30 px-3 py-1 text-[11px] font-semibold tracking-[0.2em] text-espresso-foreground backdrop-blur">{String(i + 1).padStart(2, "0")}</span>
            <div className="absolute inset-x-0 bottom-0 p-7 text-espresso-foreground">
              <h3 className="text-2xl font-medium leading-tight tracking-tight">{s.title}</h3>
              <p className="mt-2 max-h-0 overflow-hidden text-sm leading-relaxed text-espresso-foreground/80 opacity-0 transition-all duration-500 group-hover:max-h-24 group-hover:opacity-100">{s.text}</p>
              <a href="#book" className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
                View this service <span className="grid h-8 w-8 place-items-center rounded-full bg-gold-gradient text-primary-foreground transition-transform duration-500 group-hover:rotate-45"><ArrowUpRight className="h-4 w-4" /></span>
              </a>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Fleet() {
  const [i, setI] = useState(0);
  const car = fleet[i] ?? fleet[0]!;
  return (
    <section id="fleet" className="relative scroll-mt-24 py-28 md:py-36">
      <div className="mx-auto max-w-7xl px-6 md:px-8">
        <div className="text-center">
          <Reveal><Eyebrow center>Our vehicles</Eyebrow></Reveal>
          <Reveal delay={100}><H2 a="Choose your" b="ride" center /></Reveal>
          <Reveal delay={200}><p className="mx-auto mt-5 max-w-xl text-[17px] text-muted-foreground">Late model, immaculately presented and detailed before every job. Pick a vehicle to see what it suits best.</p></Reveal>
        </div>

        <Reveal delay={200} className="mt-14 grid items-center gap-10 rounded-[2.5rem] border border-border bg-card p-6 shadow-soft md:p-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="relative overflow-hidden rounded-[1.75rem] bg-secondary">
            {fleet.map((f, k) => (
              <img key={f.name} src={f.image} alt={f.name} loading="lazy" className={cn("aspect-[16/10] w-full object-cover transition-all duration-1000", k === i ? "relative scale-100 opacity-100" : "absolute inset-0 scale-105 opacity-0")} />
            ))}
            <span className="absolute left-5 top-5 rounded-full bg-card/90 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent backdrop-blur">{String(i + 1).padStart(2, "0")} / {String(fleet.length).padStart(2, "0")}</span>
          </div>
          <div key={car.name} className="animate-rise">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-accent">{car.model}</p>
            <h3 className="mt-3 text-4xl font-medium tracking-tight">{car.name}</h3>
            <p className="mt-4 leading-relaxed text-muted-foreground">{car.text}</p>
            <div className="mt-7 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-secondary p-4"><Users className="h-5 w-5 text-accent" /><p className="mt-2 text-xl font-semibold">{car.pax}</p><p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Passengers</p></div>
              <div className="rounded-2xl bg-secondary p-4"><Briefcase className="h-5 w-5 text-accent" /><p className="mt-2 text-xl font-semibold">{car.bags.split(" ")[0]}+</p><p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{car.bags}</p></div>
            </div>
            <a href="#book" className="group mt-8 inline-flex items-center gap-3 rounded-full bg-gold-gradient py-2 pl-7 pr-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-primary-foreground shadow-gold">
              Book the {car.name} <span className="grid h-10 w-10 place-items-center rounded-full bg-espresso text-primary transition-transform duration-500 group-hover:rotate-45"><ArrowUpRight className="h-4 w-4" /></span>
            </a>
          </div>
        </Reveal>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {fleet.map((f, k) => (
            <Reveal key={f.name} delay={k * 80}>
              <button onClick={() => setI(k)} className={cn("group w-full rounded-3xl border bg-card p-3 text-left transition-all duration-500", k === i ? "border-primary shadow-gold" : "border-border hover:-translate-y-1 hover:border-primary/50")}>
                <div className="overflow-hidden rounded-2xl bg-secondary"><img src={f.image} alt={f.name} loading="lazy" className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-110" /></div>
                <p className="mt-3 px-1 text-sm font-semibold">{f.name}</p>
                <p className="px-1 pb-1 text-xs text-muted-foreground">{f.pax} passengers · {f.bags} bags</p>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Airport() {
  const list = ["Flight tracking included", "Terminal meet & greet", "60 minutes free waiting", "Pre-booked fixed price"];
  return (
    <section id="airport" className="scroll-mt-24 px-4 pb-28 md:px-8 md:pb-36">
      <div className="relative mx-auto grid max-w-7xl overflow-hidden rounded-[2.5rem] bg-secondary lg:grid-cols-2">
        <Reveal className="relative min-h-[420px] overflow-hidden">
          <img src={img.airport} alt="Chauffeur beside a Mercedes S-Class and private jet" loading="lazy" className="absolute inset-0 h-full w-full animate-kenburns object-cover" />
        </Reveal>
        <div className="p-10 md:p-16">
          <Reveal><Eyebrow>Airport transfers</Eyebrow></Reveal>
          <Reveal delay={100}><H2 a="Landed, met and" b="on the move" /></Reveal>
          <Reveal delay={200}><p className="mt-6 text-[17px] leading-relaxed text-muted-foreground">We monitor your flight and adjust the pick-up automatically, so your chauffeur is waiting whether you land early or late. Meet and greet, luggage assistance and a direct, comfortable ride to your door.</p></Reveal>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {list.map((l, i) => (
              <Reveal key={l} delay={250 + i * 80} className="flex items-center gap-3 rounded-2xl bg-card px-4 py-4 text-sm font-medium shadow-soft">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gold-gradient text-primary-foreground"><BadgeCheck className="h-4 w-4" /></span>{l}
              </Reveal>
            ))}
          </div>
          <Reveal delay={600}>
            <a href="#book" className="group mt-10 inline-flex items-center gap-3 rounded-full bg-espresso py-2 pl-7 pr-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-espresso-foreground transition-colors hover:bg-accent">
              Book an airport transfer <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-gradient text-primary-foreground transition-transform duration-500 group-hover:rotate-45"><ArrowUpRight className="h-4 w-4" /></span>
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Process() {
  const steps = [
    { t: "Tell us the trip", d: "Call, email or send your details and we reply with a fixed price." },
    { t: "We confirm it", d: "Chauffeur name, vehicle and pick-up time land in your inbox." },
    { t: "Travel in comfort", d: "Your chauffeur arrives early and takes care of everything else." },
  ];
  return (
    <section className="relative pb-28 md:pb-36">
      <div className="mx-auto max-w-7xl px-6 md:px-8">
        <div className="text-center">
          <Reveal><Eyebrow center>Simple booking</Eyebrow></Reveal>
          <Reveal delay={100}><H2 a="Three steps to" b="luxury travel" center /></Reveal>
        </div>
        <div className="relative mt-16 grid gap-6 md:grid-cols-3">
          <div className="absolute left-[16%] right-[16%] top-12 hidden h-px bg-gradient-to-r from-transparent via-primary to-transparent md:block" />
          {steps.map((s, i) => (
            <Reveal key={s.t} delay={i * 150} className="group relative text-center">
              <span className="relative mx-auto grid h-24 w-24 place-items-center rounded-full border border-border bg-card text-3xl font-medium shadow-soft transition-all duration-500 group-hover:bg-gold-gradient group-hover:text-primary-foreground group-hover:shadow-gold">
                <span className="font-serif-italic text-[1.3em]">0{i + 1}</span>
              </span>
              <h3 className="mt-7 text-xl font-semibold tracking-tight">{s.t}</h3>
              <p className="mx-auto mt-2 max-w-xs text-muted-foreground">{s.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Testimonials() {
  return (
    <section className="relative overflow-hidden bg-secondary/60 py-28 md:py-36">
      <div className="mx-auto max-w-7xl px-6 md:px-8">
        <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
          <div>
            <Reveal><Eyebrow>Client words</Eyebrow></Reveal>
            <Reveal delay={100}><H2 a="Trusted by those who" b="expect more" /></Reveal>
          </div>
          <Reveal delay={200} className="flex gap-10">
            <div><p className="text-5xl font-medium tracking-tight">4.9<span className="text-2xl text-muted-foreground">/5</span></p><p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">Average rating</p></div>
            <div><p className="text-5xl font-medium tracking-tight"><CountUp to={12} suffix="k+" /></p><p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">Journeys completed</p></div>
          </Reveal>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 120} className="group relative rounded-[2rem] border border-border bg-card p-8 transition-all duration-500 hover:-translate-y-2 hover:shadow-luxe">
              <Quote className="h-9 w-9 text-primary/60" />
              <div className="mt-5 flex gap-1 text-primary">{Array.from({ length: 5 }).map((_, k) => <Star key={k} className="h-4 w-4 fill-current" />)}</div>
              <p className="mt-4 text-[17px] leading-relaxed">“{t.text}”</p>
              <div className="mt-7 flex items-center gap-3 border-t border-border pt-5">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-gold-gradient font-semibold text-primary-foreground">{t.name[0]}</span>
                <span><span className="block font-semibold">{t.name}</span><span className="text-sm text-muted-foreground">{t.role}</span></span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-24 py-28 md:py-36">
      <div className="mx-auto grid max-w-7xl gap-14 px-6 md:px-8 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <Reveal><Eyebrow>Good to know</Eyebrow></Reveal>
          <Reveal delay={100}><H2 a="Questions," b="answered" c="clearly" /></Reveal>
          <Reveal delay={200}><p className="mt-5 text-[17px] text-muted-foreground">Everything clients usually ask before their first ride. If your question isn't here, our team is on the phone around the clock.</p></Reveal>
          <Reveal delay={300} className="mt-10 overflow-hidden rounded-[2rem] bg-espresso p-8 text-espresso-foreground">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">Still unsure?</p>
            <p className="mt-3 text-2xl font-medium leading-snug">Speak with a real reservations consultant, day or night.</p>
            <a href="#book" className="group mt-7 inline-flex items-center gap-3 rounded-full bg-gold-gradient py-2 pl-7 pr-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-primary-foreground">
              Book now <span className="grid h-10 w-10 place-items-center rounded-full bg-espresso text-primary transition-transform duration-500 group-hover:rotate-45"><ArrowUpRight className="h-4 w-4" /></span>
            </a>
          </Reveal>
        </div>
        <Reveal delay={200}>
          <Accordion type="single" collapsible defaultValue="0" className="space-y-3">
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} value={String(i)} className="rounded-3xl border border-border bg-card px-6 transition-shadow data-[state=open]:shadow-soft">
                <AccordionTrigger className="gap-4 py-6 text-left text-[17px] font-semibold hover:no-underline [&>svg]:text-accent">
                  <span className="flex items-center gap-4"><span className="text-sm font-semibold text-accent">{String(i + 1).padStart(2, "0")}</span>{f.q}</span>
                </AccordionTrigger>
                <AccordionContent className="pb-6 pl-10 text-[15px] leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}

export function Cta() {
  return (
    <section className="px-4 pb-24 md:px-8">
      <Reveal className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-gold-gradient px-8 py-20 text-center md:py-24">
        <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 animate-float rounded-full bg-card/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-10 h-80 w-80 animate-float-slow rounded-full bg-card/30 blur-3xl" />
        <p className="relative text-[11px] font-semibold uppercase tracking-[0.34em] text-espresso/70">Your chauffeur awaits</p>
        <h2 className="relative mx-auto mt-5 max-w-3xl text-4xl font-medium leading-[1.05] tracking-[-0.03em] text-espresso md:text-6xl">
          Make your next arrival <span className="font-serif-italic text-[1.12em]">unforgettable</span>
        </h2>
        <div className="relative mt-10 flex flex-wrap justify-center gap-4">
          <a href="#book" className="group inline-flex items-center gap-3 rounded-full bg-espresso py-2 pl-8 pr-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-espresso-foreground">
            Get a fixed quote <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-gradient text-primary-foreground transition-transform duration-500 group-hover:rotate-45"><ArrowUpRight className="h-4 w-4" /></span>
          </a>
          <a href={`tel:${contact.phone}`} className="inline-flex items-center gap-2 rounded-full border border-espresso/30 px-8 py-4 text-[12px] font-semibold uppercase tracking-[0.2em] text-espresso transition-colors hover:bg-espresso/10">
            <Phone className="h-4 w-4" /> {contact.phone}
          </a>
        </div>
      </Reveal>
    </section>
  );
}
