import { useEffect, useRef, useState } from "react";
import { Plus, ArrowUpRight, Phone } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowSquare, CountUp, Eyebrow, Reveal, SplitWords } from "./Reveal";
import { clamp, ease, seg, tilt, useScrollFrame } from "./motion";
import { contact, faqs, img, services, testimonials } from "./data";

/* ───────────── Marquee ───────────── */
export function Marquee() {
  const row = ["Airport transfers", "Corporate travel", "Hotel transfers", "Hourly hire", "Events"];
  const Line = ({ reverse = false, outline = false }: { reverse?: boolean; outline?: boolean }) => (
    <div className={cn("flex w-max gap-10 pr-10", reverse ? "animate-marquee-reverse" : "animate-marquee")}>
      {[...row, ...row].map((t, i) => (
        <span key={i} className="flex items-center gap-10 whitespace-nowrap">
          <span className={cn("text-[clamp(40px,6vw,92px)] font-medium leading-none tracking-[-0.04em]", outline ? "text-outline" : "text-foreground")}>{t}</span>
          <span className="font-serif-italic text-[clamp(36px,5vw,80px)] leading-none text-accent">✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <section aria-label="Our services" className="relative overflow-hidden border-y border-border py-10">
      <Line />
      <div className="mt-4"><Line reverse outline /></div>
    </section>
  );
}

/* ───────────── Pinned story: the Yarra experience ───────────── */
const statement = "Not just a ride. A private, unhurried hour that belongs entirely to you.";
const spots = [
  { l: "18%", t: "34%", label: "Privacy glass", value: "Tinted rear cabin" },
  { l: "44%", t: "58%", label: "Wi-Fi & charging", value: "Work on the move" },
  { l: "66%", t: "72%", label: "Chilled refreshments", value: "Water & champagne" },
  { l: "78%", t: "38%", label: "Quilted leather", value: "Heated & massaging" },
];
const promises = ["Flight tracking on every pick-up", "Fixed fares, quoted in writing", "Vetted, career chauffeurs", "Meet & greet with name board", "24/7 live dispatch"];

export function Journey() {
  const wrap = useRef<HTMLElement>(null);
  const cam = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const wordEls = useRef<(HTMLSpanElement | null)[]>([]);
  const spotEls = useRef<(HTMLDivElement | null)[]>([]);
  const spotHead = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const line = useRef<SVGPolylineElement>(null);
  const rowEls = useRef<(HTMLDivElement | null)[]>([]);
  const prog = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const words = statement.split(" ");

  useScrollFrame(wrap, (sp, sx, sy) => {
    const vp = ease(seg(sp, 0, 0.95));
    if (cam.current) cam.current.style.transform = `translate3d(${-sx * 18}px, ${-sy * 12}px, 0) scale(${1.32 - vp * 0.28})`;
    if (shade.current) shade.current.style.opacity = String(0.62 + seg(sp, 0.62, 0.72) * 0.12);

    const h = seg(sp, 0.02, 0.1);
    if (intro.current) {
      intro.current.style.opacity = String(1 - h);
      intro.current.style.transform = `translate3d(${-sx * 10}px, ${-h * 80}px, 0) scale(${1 + h * 0.1})`;
      intro.current.style.filter = `blur(${h * 14}px)`;
    }

    const vIn = seg(sp, 0.1, 0.24);
    const vOut = seg(sp, 0.32, 0.4);
    wordEls.current.forEach((el, i) => {
      if (!el) return;
      const k = clamp(vIn * 1.8 - i * 0.06);
      el.style.opacity = String(k * (1 - vOut));
      el.style.transform = `translate3d(0, ${(1 - k) * 30 - vOut * 60}px, 0)`;
      el.style.filter = `blur(${(1 - k) * 12 + vOut * 14}px)`;
    });

    const aIn = seg(sp, 0.4, 0.5);
    const aOut = seg(sp, 0.6, 0.66);
    if (spotHead.current) {
      spotHead.current.style.opacity = String(aIn * (1 - aOut));
      spotHead.current.style.transform = `translateY(${(1 - aIn) * 30}px)`;
    }
    spotEls.current.forEach((el, i) => {
      if (!el) return;
      const k = seg(sp, 0.44 + i * 0.02, 0.48 + i * 0.02);
      el.style.transform = `translate3d(${sx * -30}px, ${sy * -20}px, 0) scale(${k * (1 - aOut)})`;
      el.style.pointerEvents = k * (1 - aOut) > 0.5 ? "auto" : "none";
    });

    const sIn = seg(sp, 0.68, 0.78);
    if (head.current) {
      head.current.style.opacity = String(sIn);
      head.current.style.transform = `translateY(${(1 - sIn) * 30}px)`;
      head.current.style.filter = `blur(${(1 - sIn) * 8}px)`;
    }
    const cIn = ease(seg(sp, 0.7, 0.84));
    if (card.current) {
      card.current.style.opacity = String(cIn);
      card.current.style.transform = `translate3d(${sx * -14}px, ${(1 - cIn) * 60 + sy * -10}px, 0) rotateY(${sx * 8}deg) rotateX(${-sy * 8}deg)`;
    }
    if (num.current) num.current.textContent = (99.8 * seg(sp, 0.72, 0.88)).toFixed(1);
    if (line.current) {
      const len = 260;
      line.current.style.strokeDasharray = String(len);
      line.current.style.strokeDashoffset = String(len * (1 - seg(sp, 0.74, 0.92)));
    }
    rowEls.current.forEach((el, i) => {
      if (!el) return;
      const k = ease(seg(sp, 0.74 + i * 0.025, 0.8 + i * 0.025));
      el.style.opacity = String(k);
      el.style.transform = `translateX(${(1 - k) * 40}px)`;
    });
    if (list.current) {
      list.current.style.opacity = String(cIn);
      list.current.style.pointerEvents = cIn > 0.5 ? "auto" : "none";
    }
    const showLast = sIn > 0.3;
    if (card.current) card.current.style.pointerEvents = showLast ? "auto" : "none";
    if (prog.current) prog.current.style.transform = `scaleX(${sp})`;
  });

  return (
    <section ref={wrap} id="journey" className="relative h-[520vh]">
      <div className="sticky top-0 h-screen overflow-hidden bg-espresso">
        <div ref={cam} className="absolute -inset-[4%] will-change-transform">
          <img src={img.interior} alt="Inside a Yarra executive car" loading="lazy" className="h-full w-full object-cover" />
        </div>
        <div ref={shade} className="absolute inset-0 bg-espresso" style={{ opacity: 0.62 }} />

        {/* Beat 0: intro */}
        <div ref={intro} className="absolute inset-0 grid place-items-center px-6 text-center text-espresso-foreground">
          <div>
            <Eyebrow n="02" light>The Yarra experience</Eyebrow>
            <h2 className="mt-6 text-[clamp(48px,8vw,128px)] font-medium leading-[0.92] tracking-[-0.05em] [text-shadow:0_2px_40px_rgb(0_0_0/0.35)]">
              Step <span className="font-serif-italic text-espresso-foreground">inside</span>
            </h2>
            <p className="mono mt-6 text-[16px] text-espresso-foreground/80">Keep scrolling</p>
          </div>
        </div>

        {/* Beat 1: statement */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 w-[min(900px,90vw)] -translate-x-1/2 -translate-y-1/2 text-center text-espresso-foreground">
          <p className="text-[clamp(32px,4.6vw,68px)] font-medium leading-[1.02] tracking-[-0.04em] [text-shadow:0_2px_40px_rgb(0_0_0/0.5)]">
            {words.map((w, i) => (
              <span key={i} ref={(el) => { wordEls.current[i] = el; }} className={cn("inline-block opacity-0", (w === "unhurried" || w === "you.") && "font-serif-italic text-espresso-foreground")}>
                {w}&nbsp;
              </span>
            ))}
          </p>
        </div>

        {/* Beat 2: hotspots */}
        <div ref={spotHead} className="pointer-events-none absolute left-6 top-[14vh] max-w-md text-espresso-foreground opacity-0 md:left-10">
          <span className="chip">The cabin</span>
          <p className="mt-4 text-[clamp(22px,2.2vw,32px)] font-medium leading-[1.1] tracking-[-0.02em] [text-shadow:0_1px_20px_rgb(0_0_0/0.5)]">Every detail prepared before you open the door.</p>
        </div>
        {spots.map((h, i) => (
          <div key={h.label} data-spot={i} ref={(el) => { spotEls.current[i] = el; }} className="cabin-spot absolute z-10 origin-top-left" style={{ left: h.l, top: h.t, transform: "scale(0)" }}>
            <Button variant="ghost"
              onClick={() => setActive(active === i ? null : i)}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              className={cn("group h-auto items-start gap-2 p-0 hover:bg-transparent", i === 3 && "-translate-x-[65%] md:translate-x-0")}
            >
              <span className="relative grid h-[22px] w-[22px] shrink-0 animate-ring place-items-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:scale-115"><Plus className="h-3 w-3" strokeWidth={2.4} /></span>
              <span className="rounded-md border border-primary/30 bg-background/95 px-3 py-2 text-left text-[16px] font-medium text-foreground shadow-soft backdrop-blur-md">
                {h.label}
                <em className={cn("block overflow-hidden not-italic text-accent transition-all duration-500", active === i ? "max-h-14 pt-1" : "max-h-0")}>{h.value}</em>
              </span>
            </Button>
          </div>
        ))}

        {/* Beat 3: station */}
        <div ref={head} className="promise-head pointer-events-none absolute left-6 top-[13vh] max-w-sm text-espresso-foreground opacity-0 md:left-10">
          <span className="chip">✕ Our promise</span>
          <p className="mt-4 text-[clamp(24px,2.4vw,36px)] font-medium leading-[1.06] tracking-[-0.025em]">Reliability you can set your watch by.</p>
        </div>
        <div ref={card} className="promise-metric absolute bottom-[8vh] left-6 w-[230px] rounded-xl border border-espresso-foreground/20 bg-espresso/40 p-5 text-espresso-foreground opacity-0 backdrop-blur-xl md:left-[34%] md:top-[38vh] md:bottom-auto md:w-[260px]">
          <h4 className="text-[16px] font-medium leading-tight">On-time arrivals<br />this year</h4>
          <p className="mono mt-1 text-[16px] opacity-70">All bookings · 12 months</p>
          <p className="mt-3 flex items-center justify-between gap-2 text-[46px] font-medium leading-none tracking-[-0.04em]">
            <span className="flex items-baseline gap-1"><span ref={num}>0.0</span><span className="mono text-[16px]">%</span></span>
            <span className="chip shrink-0">+0.6%</span>
          </p>
          <svg viewBox="0 0 220 70" className="mt-3 w-full">
            <polyline ref={line} points="0,60 30,55 60,57 90,44 120,46 150,30 180,24 214,10" fill="none" stroke="var(--primary)" strokeWidth="1.6" />
            <circle cx="90" cy="44" r="2.4" fill="var(--espresso-foreground)" />
            <circle cx="150" cy="30" r="2.4" fill="var(--espresso-foreground)" />
            <circle cx="214" cy="10" r="3.4" fill="var(--primary)" />
          </svg>
          <p className="mono mt-2 text-[16px] opacity-70">Q1 · Q2 · Q3 · Q4</p>
        </div>
        <div ref={list} className="absolute right-6 top-[30vh] hidden w-[min(430px,34vw)] rounded-lg border border-primary/30 bg-background/95 p-5 opacity-0 shadow-luxe backdrop-blur-xl md:block">
          <p className="mb-2 text-base font-semibold text-accent">The Yarra standard</p>
          {promises.map((p, i) => (
            <div
              key={p}
              ref={(el) => { rowEls.current[i] = el; }}
              className={cn("group grid grid-cols-[24px_1fr] items-center gap-3 border-b border-border py-3.5 text-[16px] leading-relaxed opacity-0 transition-[padding,color] duration-300 last:border-0 hover:pl-1.5 hover:text-accent")}
            >
              <span className="opacity-60">0{i + 1}</span>
              <span>{p}</span>
              
            </div>
          ))}
        </div>

        <div className="absolute bottom-6 left-1/2 h-[2px] w-[120px] -translate-x-1/2 overflow-hidden rounded bg-espresso-foreground/25">
          <div ref={prog} className="h-full origin-left bg-primary" style={{ transform: "scaleX(0)" }} />
        </div>
      </div>
    </section>
  );
}

/* ───────────── Services: panel slides up over the story ───────────── */

export function Services() {
  const featured = services.slice(0, 6);
  const rest = services.slice(6);
  return (
    <section id="services" className="relative z-10 -mt-[30vh] scroll-mt-0 rounded-t-[28px] bg-background px-5 pb-24 pt-20 shadow-[0_-30px_60px_-20px_oklch(0.3_0.03_70/0.25)] md:px-9 md:pb-32">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-wrap items-end justify-between gap-10">
          <div>
            <Reveal><Eyebrow n="03">Our services</Eyebrow></Reveal>
            <h2 className="mt-6 max-w-3xl text-[clamp(40px,5vw,76px)] font-medium leading-[0.98] tracking-[-0.045em]">
              <SplitWords text="One standard of care, for every kind of journey." italic={["care"]} />
            </h2>
          </div>
          <Reveal delay={200} className="max-w-sm text-[16px] leading-relaxed text-muted-foreground">
            Every service is quoted at a fixed price, driven by a career chauffeur and tracked live by our dispatch team — from the first call to the final door.
          </Reveal>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((s, i) => (
            <Reveal key={s.title} delay={(i % 3) * 120}>
              <a href="#book" {...tilt} className="group relative block h-[440px] overflow-hidden rounded-xl bg-espresso text-espresso-foreground transition-transform duration-300 ease-out will-change-transform">
                <img src={s.image} alt={s.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.07]" />
                <div className="image-caption-shade absolute inset-0" />
                <div className="absolute inset-x-5 top-5 flex items-center justify-end">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-500 group-hover:-rotate-45">→</span>
                </div>
                <div className="absolute inset-x-5 bottom-5">
                  <h3 className="text-[26px] font-medium leading-[1.05] tracking-[-0.03em]">{s.title}</h3>
                  <p className="max-h-0 overflow-hidden text-base leading-relaxed text-espresso-foreground transition-all duration-500 group-hover:mt-2 group-hover:max-h-40">{s.text}</p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-6 flex flex-wrap items-center gap-3">
          <span className="mono mr-2 text-[16px] text-muted-foreground">Also available —</span>
          {rest.map((s) => (
            <a key={s.title} href="#book" className="group mono flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-[16px] transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground">
              {s.title} <span className="transition-transform group-hover:translate-x-1">→</span>
            </a>
          ))}
        </Reveal>

        <div className="mt-20 grid grid-cols-2 border-t border-border lg:grid-cols-4">
          {[
            { n: 20, s: "+", d: 0, l: "Years on the road" },
            { n: 12400, s: "", d: 0, l: "Journeys completed" },
            { n: 99.8, s: "%", d: 1, l: "On-time arrivals" },
            { n: 4.9, s: "/5", d: 1, l: "Average client rating" },
          ].map((st, i) => (
            <Reveal key={st.l} delay={i * 100} className={cn("pt-6", i > 0 && "lg:border-l lg:border-border lg:pl-6", i % 2 === 1 && "border-l border-border pl-6 lg:pl-6")}>
              <p className="text-[clamp(36px,4vw,56px)] font-medium leading-none tracking-[-0.04em]"><CountUp to={st.n} suffix={st.s} decimals={st.d} /></p>
              <p className="mono mt-3 text-[16px] text-muted-foreground">{st.l}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export { FleetShowcase as Fleet } from "./FleetShowcase";

/* ───────────── Airport ───────────── */
export function Airport() {
  const box = useRef<HTMLDivElement>(null);
  const pic = useRef<HTMLImageElement>(null);
  useScrollFrame(
    box,
    (p, sx, sy) => {
      const k = ease(seg(p, 0.05, 0.45));
      if (box.current) box.current.style.clipPath = `inset(${(1 - k) * 14}% ${(1 - k) * 10}% ${(1 - k) * 14}% ${(1 - k) * 10}% round 24px)`;
      if (pic.current) pic.current.style.transform = `translate3d(${-sx * 14}px, ${(p - 0.5) * -60 - sy * 10}px, 0) scale(${1.25 - k * 0.13})`;
    },
    "view",
  );
  const list = ["Flight tracking included", "Terminal meet & greet", "60 minutes free waiting", "Pre-booked fixed price"];
  return (
    <section id="airport" className="scroll-mt-20 px-5 py-24 md:px-9 md:py-32">
      <div className="mx-auto grid max-w-[1400px] items-center gap-14 lg:grid-cols-[1.2fr_1fr]">
        <div ref={box} className="relative h-[520px] overflow-hidden rounded-3xl md:h-[640px]" style={{ clipPath: "inset(14% 10% round 24px)" }}>
          <img ref={pic} src={img.airport} alt="Chauffeur waiting beside a Mercedes and private jet" loading="lazy" className="absolute inset-0 h-full w-full object-cover will-change-transform" />
          <div className="absolute bottom-8 left-5 right-5 animate-float rounded-lg border border-border bg-card p-5 text-card-foreground md:left-8 md:right-auto">
            <div className="flex items-center gap-3">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary" /><span className="relative h-2 w-2 rounded-full bg-primary" /></span>
              <span className="mono text-[16px]">Live · Flight tracked</span>
            </div>
            <pre className="mono mt-3 text-[16px] leading-[1.75]">{`FLIGHT   QF 401\nSTATUS   LANDED 06:42\nCHAUFFEUR  IN ARRIVALS`}</pre>
          </div>
        </div>
        <div>
          <Reveal><Eyebrow n="05">Airport transfers</Eyebrow></Reveal>
          <h2 className="mt-6 text-[clamp(40px,4.6vw,70px)] font-medium leading-[0.98] tracking-[-0.045em]">
            <SplitWords text="Landed, met and on the move." italic={["move"]} />
          </h2>
          <Reveal delay={150}><p className="mt-6 max-w-md text-[16px] leading-relaxed text-muted-foreground">We watch your flight and adjust the pick-up automatically, so your chauffeur is waiting whether you land early or late — name board, luggage and a direct ride to your door.</p></Reveal>
          <div className="mt-10">
            {list.map((l, i) => (
              <Reveal key={l} delay={200 + i * 90}>
                <div className="group mono grid grid-cols-[34px_1fr_18px] items-center border-b border-border py-4 text-[16px] transition-all duration-300 hover:pl-2 hover:text-accent">
                  <span className="text-muted-foreground">0{i + 1}</span>{l}<span className="transition-transform group-hover:translate-x-1">→</span>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={600}>
            <a href="#book" className="group mt-10 inline-flex items-center gap-4 rounded-full bg-espresso py-2 pl-7 pr-2 text-espresso-foreground transition-colors hover:bg-accent">
              <span className="mono text-[16px] tracking-[0.04em]">Book an airport transfer</span>
              <ArrowSquare className="h-10 w-10 rounded-full" />
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Process timeline ───────────── */
export function Process() {
  const wrap = useRef<HTMLElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  useScrollFrame(
    wrap,
    (p) => {
      if (fill.current) fill.current.style.transform = `scaleY(${seg(p, 0.25, 0.7)})`;
    },
    "view",
  );
  const steps = [
    { t: "Tell us the trip", d: "Call, email or use the quote form. We reply with a fixed price, usually within minutes." },
    { t: "We confirm it", d: "Your chauffeur's name, vehicle and pick-up time land in your inbox the day before." },
    { t: "Travel in comfort", d: "Your chauffeur arrives early, handles the luggage and takes care of everything else." },
  ];
  return (
    <section ref={wrap} className="bg-secondary px-5 py-24 md:px-9 md:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-[1fr_1.2fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Reveal><Eyebrow n="06">How it works</Eyebrow></Reveal>
          <h2 className="mt-6 text-[clamp(40px,4.6vw,70px)] font-medium leading-[0.98] tracking-[-0.045em]">
            <SplitWords text="Three steps to effortless travel." italic={["effortless"]} />
          </h2>
        </div>
        <div className="relative pl-14">
          <div className="absolute bottom-0 left-[15px] top-0 w-px bg-border">
            <div ref={fill} className="h-full w-full origin-top bg-primary" style={{ transform: "scaleY(0)" }} />
          </div>
          {steps.map((s, i) => (
            <Reveal key={s.t} delay={i * 120} className="relative pb-20 last:pb-0">
              <span className="absolute -left-14 top-0 grid h-[31px] w-[31px] place-items-center rounded-full border border-primary bg-background">
                <span className="h-2 w-2 rounded-full bg-primary" />
              </span>
              <p className="mono text-[16px] text-secondary-foreground">Step 0{i + 1}</p>
              <h3 className="mt-3 text-[clamp(28px,3vw,44px)] font-medium leading-none tracking-[-0.035em]">{s.t}</h3>
              <p className="mt-4 max-w-md text-muted-foreground">{s.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Testimonials ───────────── */
const QUOTE_MS = 7000;
export function Testimonials() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % testimonials.length), QUOTE_MS);
    return () => clearInterval(id);
  }, [i]);
  const t = testimonials[i] ?? testimonials[0];
  if (!t) return null;
  return (
    <section className="px-5 py-24 md:px-9 md:py-36">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-border bg-[linear-gradient(135deg,var(--card),color-mix(in_oklch,var(--champagne)_40%,var(--background)))] px-6 py-16 text-center shadow-soft md:px-14 md:py-20">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-gold-glow/25 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute left-6 top-2 font-serif-italic text-[180px] leading-none text-primary/20 md:left-12">“</span>
        <Reveal><Eyebrow n="07" center>Client words</Eyebrow></Reveal>
        <div className="mt-6 flex justify-center gap-1 text-accent">{"★★★★★".split("").map((s, k) => <span key={k}>{s}</span>)}</div>
        <blockquote key={i} className="mt-8 min-h-[3.3em] text-[clamp(26px,3.4vw,50px)] font-medium leading-[1.12] tracking-[-0.035em]">
          {`“${t.text}”`.split(" ").map((w, k) => (
            <span key={k} className="animate-blur-in" style={{ animationDelay: `${k * 35}ms` }}>{w}&nbsp;</span>
          ))}
        </blockquote>
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          {testimonials.map((x, k) => (
            <button key={x.name} onClick={() => setI(k)} className={cn("relative flex w-56 items-center gap-3 overflow-hidden rounded-xl border px-3 py-3 text-left transition-all", k === i ? "border-primary bg-card shadow-soft" : "border-border bg-card/50 hover:-translate-y-0.5 hover:border-primary/60")}>
              <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full text-base font-semibold", k === i ? "gold-finish text-primary-foreground" : "bg-secondary text-accent")}>{x.name.split(" ").map((p) => p[0]).join("")}</span>
              <span><span className="block text-base font-semibold">{x.name}</span>
              <span className="mono block text-[16px] text-muted-foreground">{x.role}</span></span>
              {k === i && <span key={i} className="absolute inset-x-0 bottom-0 block h-[2px] origin-left animate-fill bg-primary" style={{ animationDuration: `${QUOTE_MS}ms` }} />}
            </button>
          ))}
        </div>
        <p className="relative mt-8 text-base text-muted-foreground">Rated <span className="font-semibold text-accent">4.9 / 5</span> by our clients</p>
      </div>
    </section>
  );
}

/* ───────────── FAQ ───────────── */
export function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 border-t border-border px-5 py-24 md:px-9 md:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <Reveal><Eyebrow n="08">Good to know</Eyebrow></Reveal>
          <h2 className="mt-6 text-[clamp(40px,4.6vw,70px)] font-medium leading-[0.98] tracking-[-0.045em]">
            <SplitWords text="Questions, answered clearly." italic={["answered"]} />
          </h2>
          <Reveal delay={200} className="mt-10 max-w-sm border-l-2 border-primary pl-5">
            <p className="text-lg font-medium">Still unsure?</p>
            <p className="mt-1 text-muted-foreground">Speak with a real reservations consultant, day or night.</p>
            <a href={`tel:${contact.phone}`} className="group mono mt-5 inline-flex items-center gap-3 text-[16px]">{contact.phone} <ArrowSquare /></a>
          </Reveal>
        </div>
        <Reveal delay={150}>
          <Accordion type="single" collapsible defaultValue="0">
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} value={String(i)} className="border-border">
                <AccordionTrigger className="group gap-6 py-6 text-left text-[18px] font-medium tracking-tight hover:no-underline [&>svg]:hidden">
                  <span className="flex items-baseline gap-5 transition-transform duration-300 group-hover:translate-x-1.5">
                    <span className="mono text-[16px] text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                    {f.q}
                  </span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border transition-all duration-500 group-hover:border-primary group-data-[state=open]:rotate-45 group-data-[state=open]:bg-primary group-data-[state=open]:text-primary-foreground">
                    <Plus className="h-4 w-4" />
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-6 pl-11 pr-12 text-[16px] leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── Closing call to action ───────────── */
export function Cta() {
  const wrap = useRef<HTMLElement>(null);
  const pic = useRef<HTMLImageElement>(null);
  useScrollFrame(
    wrap,
    (p, sx) => {
      if (pic.current) pic.current.style.transform = `translate3d(${-sx * 16}px, ${(p - 0.5) * 120}px, 0) scale(1.2)`;
    },
    "view",
  );
  return (
    <section ref={wrap} className="relative overflow-hidden">
      <div className="relative grid min-h-[680px] place-items-center overflow-hidden px-5 py-28 text-center text-espresso-foreground">
        <img ref={pic} src={img.airport} alt="Executive car and chauffeur beside a private jet" loading="lazy" className="absolute inset-0 h-full w-full object-cover will-change-transform" />
        <div className="absolute inset-0 bg-espresso/75" />
        <div className="relative">
          <Eyebrow n="09" center light>Your chauffeur awaits</Eyebrow>
          <h2 className="mx-auto mt-8 max-w-5xl text-5xl font-medium leading-[1.06] md:text-7xl lg:text-8xl">
            <Reveal><span>Your next journey.</span><br /><span className="font-serif-italic text-espresso-foreground">Beautifully arranged.</span></Reveal>
          </h2>
          <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-espresso-foreground/90">From the first pick-up to the final destination, leave every detail to Yarra.</p>
          <Reveal delay={300} className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button asChild size="lg" className="gold-finish group h-14 w-full justify-between rounded-md px-6 text-base text-primary-foreground shadow-soft transition-transform hover:-translate-y-1 hover:text-primary-foreground sm:w-60">
              <a href="#book">Get a fixed quote<ArrowUpRight className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></a>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-14 w-full gap-3 rounded-md border-espresso-foreground/50 bg-espresso/25 px-6 text-espresso-foreground backdrop-blur-md hover:bg-espresso-foreground hover:text-espresso sm:w-auto">
              <a href={`tel:${contact.phone}`}><Phone />{contact.phone}</a>
            </Button>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
