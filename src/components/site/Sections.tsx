import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { ArrowSquare, CountUp, Eyebrow, Reveal, SplitWords } from "./Reveal";
import { clamp, ease, seg, tilt, useScrollFrame } from "./motion";
import { contact, faqs, fleet, img, services, testimonials } from "./data";

/* ───────────── Marquee ───────────── */
export function Marquee() {
  const row = ["Airport transfers", "Corporate travel", "Weddings", "Hotel transfers", "Hourly hire", "Events"];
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
  const [row, setRow] = useState<number | null>(null);
  const words = statement.split(" ");

  useScrollFrame(wrap, (sp, sx, sy) => {
    const vp = ease(seg(sp, 0, 0.95));
    if (cam.current) cam.current.style.transform = `translate3d(${-sx * 18}px, ${-sy * 12}px, 0) scale(${1.32 - vp * 0.28})`;
    if (shade.current) shade.current.style.opacity = String(0.25 + seg(sp, 0.62, 0.72) * 0.3);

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
        <div ref={shade} className="absolute inset-0 bg-espresso" style={{ opacity: 0.25 }} />

        {/* Beat 0: intro */}
        <div ref={intro} className="absolute inset-0 grid place-items-center px-6 text-center text-espresso-foreground">
          <div>
            <Eyebrow n="02" light>The Yarra experience</Eyebrow>
            <h2 className="mt-6 text-[clamp(48px,8vw,128px)] font-medium leading-[0.92] tracking-[-0.05em] [text-shadow:0_2px_40px_rgb(0_0_0/0.35)]">
              Step <span className="font-serif-italic text-primary">inside</span>
            </h2>
            <p className="mono mt-6 text-[11px] text-espresso-foreground/80">Keep scrolling</p>
          </div>
        </div>

        {/* Beat 1: statement */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 w-[min(900px,90vw)] -translate-x-1/2 -translate-y-1/2 text-center text-espresso-foreground">
          <p className="text-[clamp(32px,4.6vw,68px)] font-medium leading-[1.02] tracking-[-0.04em] [text-shadow:0_2px_40px_rgb(0_0_0/0.5)]">
            {words.map((w, i) => (
              <span key={i} ref={(el) => { wordEls.current[i] = el; }} className={cn("inline-block opacity-0", (w === "unhurried" || w === "you.") && "font-serif-italic text-primary")}>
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
          <div key={h.label} ref={(el) => { spotEls.current[i] = el; }} className="absolute z-10 origin-top-left" style={{ left: h.l, top: h.t, transform: "scale(0)" }}>
            <button
              onClick={() => setActive(active === i ? null : i)}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              className="group flex items-start gap-2"
            >
              <span className="relative grid h-[22px] w-[22px] shrink-0 animate-ring place-items-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:scale-115"><Plus className="h-3 w-3" strokeWidth={2.4} /></span>
              <span className="mono rounded-[4px] bg-card/75 px-2.5 py-1.5 text-left text-[10.5px] text-foreground backdrop-blur-md">
                {h.label}
                <em className={cn("block overflow-hidden not-italic text-accent transition-all duration-500", active === i ? "max-h-5 pt-1" : "max-h-0")}>{h.value}</em>
              </span>
            </button>
          </div>
        ))}

        {/* Beat 3: station */}
        <div ref={head} className="pointer-events-none absolute left-6 top-[13vh] max-w-sm text-espresso-foreground opacity-0 md:left-10">
          <span className="chip">✕ Our promise</span>
          <p className="mt-4 text-[clamp(24px,2.4vw,36px)] font-medium leading-[1.06] tracking-[-0.025em]">Reliability you can set your watch by.</p>
        </div>
        <div ref={card} className="absolute bottom-[8vh] left-6 w-[230px] rounded-xl border border-espresso-foreground/20 bg-espresso/40 p-5 text-espresso-foreground opacity-0 backdrop-blur-xl md:left-[36%] md:top-[38vh] md:bottom-auto md:w-[260px]">
          <h4 className="text-[15px] font-medium leading-tight">On-time arrivals<br />this year</h4>
          <p className="mono mt-1 text-[9.5px] opacity-70">All bookings · 12 months</p>
          <p className="mt-3 flex items-baseline gap-1 text-[46px] font-medium leading-none tracking-[-0.04em]"><span ref={num}>0.0</span><span className="mono text-[11px]">%</span></p>
          <span className="chip absolute right-4 top-[92px]">+0.6%</span>
          <svg viewBox="0 0 220 70" className="mt-3 w-full">
            <polyline ref={line} points="0,60 30,55 60,57 90,44 120,46 150,30 180,24 214,10" fill="none" stroke="var(--primary)" strokeWidth="1.6" />
            <circle cx="90" cy="44" r="2.4" fill="var(--espresso-foreground)" />
            <circle cx="150" cy="30" r="2.4" fill="var(--espresso-foreground)" />
            <circle cx="214" cy="10" r="3.4" fill="var(--primary)" />
          </svg>
          <p className="mono mt-2 text-[9.5px] opacity-70">Q1 · Q2 · Q3 · Q4</p>
        </div>
        <div ref={list} className="absolute right-6 top-[30vh] hidden w-[min(400px,36vw)] rounded-xl bg-card/70 opacity-0 px-4 py-1.5 backdrop-blur-xl md:block">
          {promises.map((p, i) => (
            <div
              key={p}
              ref={(el) => { rowEls.current[i] = el; }}
              onClick={() => setRow(row === i ? null : i)}
              className={cn("group mono grid cursor-pointer grid-cols-[30px_1fr_16px] gap-2 border-b border-border py-3 text-[11px] opacity-0 transition-[padding,color] duration-300 last:border-0 hover:pl-1.5 hover:text-accent", row === i && "pl-1.5 text-accent")}
            >
              <span className="opacity-60">0{i + 1}</span>
              <span>{p}</span>
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </div>
          ))}
        </div>

        <div className="absolute bottom-6 left-1/2 h-[2px] w-[120px] -translate-x-1/2 overflow-hidden rounded bg-espresso-foreground/25">
          <div ref={prog} className="h-full origin-left" style={{ transform: "scaleX(0)" }} data-x=" bg-primary" />
        </div>
      </div>
    </section>
  );
}

/* ───────────── Services: panel slides up over the story ───────────── */
const svcLabels = ["Executive", "Corporate", "Airport", "Private hire", "Business", "Town car", "Weddings", "Hotels", "Events", "Corporate cabs"];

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
          <Reveal delay={200} className="max-w-sm text-[15px] leading-relaxed text-muted-foreground">
            Every service is quoted at a fixed price, driven by a career chauffeur and tracked live by our dispatch team — from the first call to the final door.
          </Reveal>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((s, i) => (
            <Reveal key={s.title} delay={(i % 3) * 120}>
              <a href="#book" {...tilt} className="group relative block h-[440px] overflow-hidden rounded-xl bg-espresso text-espresso-foreground transition-transform duration-300 ease-out will-change-transform">
                <img src={s.image} alt={s.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.07]" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,oklch(0.2_0.015_65/0.45),transparent_35%,transparent_50%,oklch(0.2_0.015_65/0.82))]" />
                <div className="absolute inset-x-5 top-5 flex items-center justify-between">
                  <span className="mono text-[10.5px]">[{svcLabels[i]}]</span>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-500 group-hover:-rotate-45">→</span>
                </div>
                <div className="absolute inset-x-5 bottom-5">
                  <span className="mono text-[10px] text-primary">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-1 text-[26px] font-medium leading-[1.05] tracking-[-0.03em]">{s.title}</h3>
                  <p className="max-h-0 overflow-hidden text-[13.5px] leading-relaxed text-espresso-foreground/80 transition-all duration-500 group-hover:mt-2 group-hover:max-h-20">{s.text}</p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-6 flex flex-wrap items-center gap-3">
          <span className="mono mr-2 text-[11px] text-muted-foreground">Also available —</span>
          {rest.map((s) => (
            <a key={s.title} href="#book" className="group mono flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-[10.5px] transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground">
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
              <p className="mono mt-3 text-[10.5px] text-muted-foreground">{st.l}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Fleet: pinned horizontal scroll ───────────── */
export function Fleet() {
  const wrap = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const [pin, setPin] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setPin(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useScrollFrame(wrap, (sp) => {
    const t = track.current;
    if (!t) return;
    if (!pin) {
      t.style.transform = "";
      return;
    }
    const dist = t.scrollWidth - window.innerWidth;
    t.style.transform = `translate3d(${-sp * dist}px,0,0)`;
    if (bar.current) bar.current.style.transform = `scaleX(${sp})`;
    if (counter.current) counter.current.textContent = String(Math.min(fleet.length, Math.floor(sp * fleet.length) + 1)).padStart(2, "0");
    t.querySelectorAll<HTMLElement>("[data-car]").forEach((el) => {
      const r = el.getBoundingClientRect();
      const c = (r.left + r.width / 2 - window.innerWidth / 2) / window.innerWidth;
      el.style.transform = `translate3d(${c * -80}px,0,0)`;
    });
  });

  return (
    <section ref={wrap} id="fleet" className={cn("relative", pin ? "h-[420vh]" : "")}>
      <div className={cn(pin ? "sticky top-0 flex h-screen flex-col justify-center overflow-hidden" : "py-24")}>
        <div ref={track} className={cn("flex items-stretch gap-6 px-5 md:px-9 will-change-transform", !pin && "no-scrollbar snap-x snap-mandatory overflow-x-auto")}>
          <div className="flex w-[82vw] shrink-0 snap-start flex-col justify-center pr-6 lg:w-[34vw]">
            <Eyebrow n="04">The fleet</Eyebrow>
            <h2 className="mt-6 text-[clamp(44px,5.4vw,86px)] font-medium leading-[0.95] tracking-[-0.045em]">
              Choose <br />your <span className="font-serif-italic text-accent">ride.</span>
            </h2>
            <p className="mt-6 max-w-sm text-muted-foreground">Late model, detailed before every booking and matched to your group, luggage and occasion.</p>
            <p className="mono mt-10 flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="h-px w-10 bg-foreground" /> Scroll to drive through
            </p>
          </div>
          {fleet.map((f, i) => (
            <article key={f.name} className="group relative flex h-[68vh] min-h-[460px] w-[86vw] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-border bg-card lg:w-[62vw]">
              <span aria-hidden className="text-outline pointer-events-none absolute left-6 top-4 whitespace-nowrap text-[clamp(70px,11vw,200px)] font-semibold leading-none tracking-[-0.05em] opacity-60 transition-opacity duration-700 group-hover:opacity-100">
                {f.name.split(" ")[1] ?? f.name}
              </span>
              <div className="relative flex items-start justify-between p-6">
                <span className="mono text-[11px] text-muted-foreground">{String(i + 1).padStart(2, "0")} / {String(fleet.length).padStart(2, "0")}</span>
                <span className="chip">{f.model}</span>
              </div>
              <div data-car className="relative flex min-h-0 flex-1 items-center justify-center px-10 py-2 will-change-transform">
                <img src={f.image} alt={f.name} loading="lazy" className="h-full w-full object-contain mix-blend-multiply transition-transform duration-1000 group-hover:scale-105" />
              </div>
              <div className="relative grid gap-4 border-t border-border p-6 md:grid-cols-[1fr_auto_auto] md:items-end">
                <div>
                  <h3 className="text-3xl font-medium tracking-[-0.03em]">{f.name}</h3>
                  <p className="mt-1 max-w-md text-sm text-muted-foreground">{f.text}</p>
                </div>
                <div className="mono flex gap-6 text-[10.5px]">
                  <span><span className="block text-2xl font-medium normal-case tracking-tight text-foreground">{f.pax}</span>Passengers</span>
                  <span><span className="block text-2xl font-medium normal-case tracking-tight text-foreground">{f.bags.split(" ")[0]}</span>Large bags</span>
                </div>
                <a href="#book" className="group/b mono flex items-center gap-3 text-[11px]">Book <ArrowSquare className="group-hover/b:translate-x-1" /></a>
              </div>
            </article>
          ))}
          <div className="w-[4vw] shrink-0" />
        </div>
        {pin && (
          <div className="mx-9 mt-8 flex items-center gap-4">
            <span className="mono text-[11px]"><span ref={counter}>01</span> / {String(fleet.length).padStart(2, "0")}</span>
            <div className="h-[2px] flex-1 overflow-hidden bg-border"><div ref={bar} className="h-full origin-left" style={{ transform: "scaleX(0)" }} data-x=" bg-primary" /></div>
          </div>
        )}
      </div>
    </section>
  );
}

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
          <div className="absolute bottom-8 left-8 animate-float rounded-xl border border-espresso-foreground/25 bg-espresso/45 p-5 text-espresso-foreground backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary" /><span className="relative h-2 w-2 rounded-full bg-primary" /></span>
              <span className="mono text-[10px]">Live · Flight tracked</span>
            </div>
            <pre className="mono mt-3 text-[11px] leading-[1.75]">{`FLIGHT   QF 401\nSTATUS   LANDED 06:42\nCHAUFFEUR  IN ARRIVALS`}</pre>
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
                <div className="group mono grid grid-cols-[34px_1fr_18px] items-center border-b border-border py-4 text-[11.5px] transition-all duration-300 hover:pl-2 hover:text-accent">
                  <span className="text-muted-foreground">0{i + 1}</span>{l}<span className="transition-transform group-hover:translate-x-1">→</span>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={600}>
            <a href="#book" className="group mt-10 inline-flex items-center gap-4 rounded-full bg-espresso py-2 pl-7 pr-2 text-espresso-foreground transition-colors hover:bg-accent">
              <span className="mono text-[11.5px] tracking-[0.16em]">Book an airport transfer</span>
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
    <section ref={wrap} className="bg-secondary/60 px-5 py-24 md:px-9 md:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-[1fr_1.2fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Reveal><Eyebrow n="06">How it works</Eyebrow></Reveal>
          <h2 className="mt-6 text-[clamp(40px,4.6vw,70px)] font-medium leading-[0.98] tracking-[-0.045em]">
            <SplitWords text="Three steps to effortless travel." italic={["effortless"]} />
          </h2>
        </div>
        <div className="relative pl-14">
          <div className="absolute bottom-0 left-[15px] top-0 w-px bg-border">
            <div ref={fill} className="h-full w-full origin-top" style={{ transform: "scaleY(0)" }} data-x=" bg-primary" />
          </div>
          {steps.map((s, i) => (
            <Reveal key={s.t} delay={i * 120} className="relative pb-20 last:pb-0">
              <span className="absolute -left-14 top-0 grid h-[31px] w-[31px] place-items-center rounded-full border border-primary bg-background">
                <span className="h-2 w-2 rounded-full bg-primary" />
              </span>
              <p className="mono text-[11px] text-accent">Step 0{i + 1}</p>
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
  const t = testimonials[i] ?? testimonials[0]!;
  return (
    <section className="px-5 py-24 md:px-9 md:py-36">
      <div className="mx-auto max-w-5xl text-center">
        <Reveal><Eyebrow n="07" center>Client words</Eyebrow></Reveal>
        <div className="mt-6 flex justify-center gap-1 text-accent">{"★★★★★".split("").map((s, k) => <span key={k}>{s}</span>)}</div>
        <blockquote key={i} className="mt-8 min-h-[3.3em] text-[clamp(26px,3.4vw,50px)] font-medium leading-[1.12] tracking-[-0.035em]">
          {`“${t.text}”`.split(" ").map((w, k) => (
            <span key={k} className="animate-blur-in" style={{ animationDelay: `${k * 35}ms` }}>{w}&nbsp;</span>
          ))}
        </blockquote>
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          {testimonials.map((x, k) => (
            <button key={x.name} onClick={() => setI(k)} className={cn("relative w-48 overflow-hidden rounded-lg border px-4 py-3 text-left transition-colors", k === i ? "border-primary bg-card" : "border-border hover:border-primary/60")}>
              <span className="block text-sm font-semibold">{x.name}</span>
              <span className="mono block text-[9.5px] text-muted-foreground">{x.role}</span>
              {k === i && <span key={i} className="absolute inset-x-0 bottom-0 block h-[2px] origin-left animate-fill bg-primary" style={{ animationDuration: `${QUOTE_MS}ms` }} />}
            </button>
          ))}
        </div>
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
            <a href={`tel:${contact.phone}`} className="group mono mt-5 inline-flex items-center gap-3 text-[11.5px]">{contact.phone} <ArrowSquare /></a>
          </Reveal>
        </div>
        <Reveal delay={150}>
          <Accordion type="single" collapsible defaultValue="0">
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} value={String(i)} className="border-border">
                <AccordionTrigger className="group gap-6 py-6 text-left text-[18px] font-medium tracking-tight hover:no-underline [&>svg]:hidden">
                  <span className="flex items-baseline gap-5 transition-transform duration-300 group-hover:translate-x-1.5">
                    <span className="mono text-[10.5px] text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                    {f.q}
                  </span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border transition-all duration-500 group-hover:border-primary group-data-[state=open]:rotate-45 group-data-[state=open]:bg-primary group-data-[state=open]:text-primary-foreground">
                    <Plus className="h-4 w-4" />
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-6 pl-11 pr-12 text-[15px] leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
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
      <div className="relative grid min-h-[90vh] place-items-center overflow-hidden px-5 py-28 text-center text-espresso-foreground">
        <img ref={pic} src={img.wedding} alt="Chauffeur opening the door of a white Rolls-Royce" loading="lazy" className="absolute inset-0 h-full w-full object-cover will-change-transform" />
        <div className="absolute inset-0 bg-espresso/55" />
        <div className="relative">
          <Eyebrow n="09" center light>Your chauffeur awaits</Eyebrow>
          <h2 className="mx-auto mt-8 max-w-5xl text-[clamp(48px,7.4vw,124px)] font-medium leading-[0.92] tracking-[-0.05em]">
            <SplitWords text="Make your next arrival unforgettable." italic={["unforgettable"]} />
          </h2>
          <Reveal delay={300} className="mt-12 flex flex-wrap justify-center gap-6">
            <a href="#book" className="group flex items-center gap-4 rounded-full bg-primary py-2 pl-7 pr-2 text-primary-foreground transition-colors hover:bg-card">
              <span className="mono text-[11.5px] tracking-[0.16em]">Get a fixed quote</span>
              <ArrowSquare className="h-10 w-10 rounded-full bg-espresso text-primary" />
            </a>
            <a href={`tel:${contact.phone}`} className="mono flex items-center rounded-full border border-espresso-foreground/40 px-7 text-[11.5px] transition-colors hover:border-primary hover:text-primary">{contact.phone}</a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
