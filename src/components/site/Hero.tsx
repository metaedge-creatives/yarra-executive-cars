import { useEffect, useRef, useState, type ReactNode } from "react";
import { Calendar, CheckCircle2, Clock, MapPin, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ArrowSquare } from "./Reveal";
import { useScrollFrame } from "./motion";
import { img } from "./data";
import { RiverMotion } from "./RiverMotion";

const words = ["composed.", "on time.", "in style.", "unhurried."];
const slides = [
  { src: img.heroChauffeur, tag: "Executive", v: "S-Class" },
  { src: img.airport, tag: "Airport Transfer", v: "S-Class" },
  { src: img.corporate, tag: "Corporate", v: "Executive Sedan" },
  { src: img.luggage, tag: "Hotel", v: "S-Class" },
];
const SLIDE_MS = 5200;

export function Hero() {
  const [w, setW] = useState(0);
  const [s, setS] = useState(0);
  const [mode, setMode] = useState<"transfer" | "hourly">("transfer");
  const [sent, setSent] = useState(false);
  const sec = useRef<HTMLElement>(null);
  const arch = useRef<HTMLDivElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const a = setInterval(() => setW((x) => (x + 1) % words.length), 2600);
    const b = setInterval(() => setS((x) => (x + 1) % slides.length), SLIDE_MS);
    return () => {
      clearInterval(a);
      clearInterval(b);
    };
  }, []);

  useScrollFrame(
    sec,
    (p, sx, sy) => {
      const out = Math.max(0, p - 0.5) * 2; // 0 while hero fully visible
      if (arch.current) arch.current.style.transform = `translate3d(${-sx * 18}px, ${-sy * 12 + out * 60}px, 0)`;
      if (hud.current) hud.current.style.transform = `translate3d(${sx * 26}px, ${sy * 18}px, 0)`;
      if (copy.current) {
        copy.current.style.transform = `translate3d(${-sx * 8}px, ${-out * 80}px, 0)`;
        copy.current.style.filter = `blur(${out * 8}px)`;
        copy.current.style.opacity = String(1 - out * 0.9);
      }
    },
    "view",
  );

  return (
    <section ref={sec} id="top" className="relative overflow-hidden pt-32 lg:pt-36">
      <RiverMotion className="absolute inset-x-0 bottom-0 h-24" />
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-10 px-5 pb-12 md:px-9 lg:grid-cols-[0.95fr_1.05fr] lg:pb-16">
        {/* Copy */}
        <div ref={copy} className="relative z-10 will-change-transform">
          <div className="animate-rise flex items-center gap-3" style={{ animationDelay: "1.7s" }}>
            <span className="chip">Yarra Executive Cars</span>
            <span className="mono text-[16px] text-muted-foreground">24 / 7 · fixed fares</span>
          </div>
          <h1 className="mt-7 text-[58px] font-medium leading-[1.03] md:text-[88px] lg:text-[96px] xl:text-[112px]">
            <span className="block overflow-hidden pb-[0.06em]">
              <span className="block animate-word" style={{ animationDelay: "1.8s" }}>Arrive</span>
            </span>
            <span className="relative block h-[1.22em] overflow-hidden">
              <span key={w} className="absolute left-0 top-0 block animate-word whitespace-nowrap font-serif-italic text-[1.04em] text-accent" style={{ animationDelay: w === 0 ? "1.95s" : "0s" }}>
                {words[w]}
              </span>
            </span>
          </h1>
          <p className="animate-rise mt-8 max-w-md text-[17px] leading-relaxed text-muted-foreground" style={{ animationDelay: "2.1s" }}>
            Career chauffeurs and immaculate late-model cars for the boardroom, the runway and every quiet moment in between.
          </p>
          <div className="animate-rise mt-9 flex flex-wrap items-center gap-7" style={{ animationDelay: "2.25s" }}>
            <Button asChild size="lg" className="group h-12 rounded-none gap-5 px-6"><a href="#book">Get a quote<ArrowSquare className="bg-transparent" /></a></Button>
            <a href="#fleet" className="group mono flex items-center gap-3 text-[16px]">
              <span className="link-roll"><span>Explore the fleet</span><span aria-hidden>Explore the fleet</span></span>
              <span className="h-px w-8 bg-foreground transition-all duration-500 group-hover:w-14 group-hover:bg-accent" />
            </a>
          </div>
          <div className="animate-rise mono mt-14 border-l-2 border-riverbank pl-4 text-[16px] leading-[1.9] text-riverbank" style={{ animationDelay: "2.4s" }}>
            Executive · Airport Transfer · Corporate
            <br />
            Hotels · Hourly hire · Events
          </div>
        </div>

        {/* Visual */}
        <div className="relative lg:h-[660px]">
          <div ref={arch} className="relative ml-auto h-[520px] w-full will-change-transform md:h-[620px] lg:h-full lg:w-[88%]">
            <div className="animate-unveil absolute inset-0 overflow-hidden rounded-lg bg-secondary" style={{ animationDelay: "1.6s" }}>
              {slides.map((sl, i) => (
                <img
                  key={i}
                  src={sl.src}
                  alt="Yarra chauffeur service"
                  width={1200}
                  height={1500}
                  className={cn("editorial-cool absolute inset-0 h-full w-full object-cover transition-all duration-[1600ms] ease-out", i === s ? "scale-105 opacity-100" : "scale-[1.18] opacity-0")}
                />
              ))}
              <div className="absolute inset-0 bg-espresso/15" />
              {/* HUD */}
              <div ref={hud} className="absolute left-6 top-12 hidden text-espresso-foreground md:left-10 md:block">
                <div className="flex items-center gap-3">
                  <span className="chip">{slides[s]?.tag}</span>
                  <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary" /><span className="relative h-2 w-2 rounded-full bg-primary" /></span>
                </div>
                <pre className="brackets mono mt-4 text-[16px] leading-[1.7] [text-shadow:0_1px_6px_rgb(0_0_0/0.4)]">{`VEHICLE  ${slides[s]?.v}\nCHAUFFEUR  ON DUTY\nSTATUS  EN ROUTE`}</pre>
              </div>
              {/* slide progress */}
              <div className="absolute inset-x-8 bottom-8 flex gap-2">
                {slides.map((_, i) => (
                  <button key={i} aria-label={`Show photo ${i + 1}`} onClick={() => setS(i)} className="h-[2px] flex-1 overflow-hidden bg-espresso-foreground/30">
                    {i === s && <span key={s} className="block h-full origin-left animate-fill bg-primary" style={{ animationDuration: `${SLIDE_MS}ms` }} />}
                    {i < s && <span className="block h-full bg-espresso-foreground/80" />}
                  </button>
                ))}
              </div>
            </div>
            {/* Rotating seal */}
            <div className="animate-rise absolute -left-6 top-16 hidden h-28 w-28 place-items-center rounded-full bg-background lg:grid" style={{ animationDelay: "2.6s" }}>
              <svg viewBox="0 0 100 100" className="absolute inset-1 animate-spin-slow text-accent">
                <defs><path id="seal" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
                <text fontSize="8.4" letterSpacing="0" fill="currentColor" className="font-sans"><textPath href="#seal">YARRA EXECUTIVE CARS · PRIVATE CHAUFFEURS ·</textPath></text>
              </svg>
              <span className="font-serif-italic text-3xl text-accent">Y</span>
            </div>
          </div>

          {/* Get a Quote */}
          <div id="book" className="animate-rise relative z-10 mx-auto -mt-16 w-[94%] max-w-[380px] scroll-mt-28 rounded-lg border border-border bg-card p-6 shadow-luxe lg:absolute lg:bottom-6 lg:left-0 lg:mt-0 lg:w-[340px]" style={{ animationDelay: "2.2s" }}>
            <div className="flex items-start justify-between">
              <div>
                <p className="mono text-[16px] text-muted-foreground">Reserve your journey</p>
                <h2 className="mt-2 text-[28px] font-medium leading-none tracking-tight">Get a <span className="font-serif-italic text-accent text-[1.15em]">quote</span></h2>
              </div>
              <span className="mono rounded-[3px] border border-border px-2 py-1 text-[16px] text-accent">Fixed fare</span>
            </div>
            <div className="mono relative mt-5 grid grid-cols-2 border-b border-border text-[16px]">
              {(["transfer", "hourly"] as const).map((m) => (
                <button key={m} type="button" onClick={() => setMode(m)} className={cn("pb-3 text-left transition-colors", mode === m ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>
                  {m === "transfer" ? "Transfer" : "By the hour"}
                </button>
              ))}
              <span className={cn("absolute -bottom-px h-[2px] w-1/2 bg-primary transition-transform duration-500", mode === "hourly" && "translate-x-full")} />
            </div>
            {sent ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-9 w-9 text-accent" />
                <p className="mt-3 font-semibold">Thank you</p>
                <p className="mt-1 text-base text-muted-foreground">We'll call you shortly with a fixed price.</p>
              </div>
            ) : (
              <form className="mt-2" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                <Field icon={MapPin} label="Pick-up"><input required placeholder="Address, hotel or airport" className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground/60" /></Field>
                {mode === "transfer" ? (
                  <Field icon={MapPin} label="Drop-off"><input required placeholder="Destination" className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground/60" /></Field>
                ) : (
                  <Field icon={Clock} label="Hours"><select className="w-full bg-transparent text-base outline-none">{[2, 3, 4, 6, 8, 10, 12].map((h) => <option key={h}>{h} hours</option>)}</select></Field>
                )}
                <div className="grid grid-cols-2 gap-5">
                  <Field icon={Calendar} label="Date"><input required type="date" className="w-full bg-transparent text-base outline-none" /></Field>
                  <Field icon={Users} label="Guests"><select className="w-full bg-transparent text-base outline-none">{[1, 2, 3, 4, 5, 6, 7].map((h) => <option key={h}>{h}</option>)}</select></Field>
                </div>
                <Button type="submit" className="group mt-6 flex h-auto w-full items-center justify-between rounded-full bg-riverbank py-2 pl-6 pr-2 text-riverbank-foreground transition-colors hover:bg-primary">
                  <span className="mono text-[16px] tracking-[0.04em]">Get my fixed price</span>
                  <ArrowSquare className="h-9 w-9 rounded-full" />
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* scroll hint */}
      <a href="#journey" className="mono absolute bottom-6 right-9 hidden items-center gap-3 text-[16px] text-muted-foreground lg:flex">
        <span className="grid h-5 w-5 place-items-center rounded-full border-[1.3px] border-current"><span className="block h-1.5 w-1.5 -translate-y-px rotate-45 animate-nudge border-b border-r border-current" /></span>
        Scroll to explore
      </a>
    </section>
  );
}

function Field({ icon: Icon, label, children }: { icon: typeof MapPin; label: string; children: ReactNode }) {
  return (
    <label className="group block border-b border-border pb-2.5 pt-4 transition-colors focus-within:border-primary">
      <span className="mono flex items-center gap-1.5 text-[16px] text-muted-foreground transition-colors group-focus-within:text-accent"><Icon className="h-3 w-3" />{label}</span>
      <span className="mt-1 block">{children}</span>
    </label>
  );
}
