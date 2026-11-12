import { useEffect, useRef, useState, type ElementType, type ReactNode, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const style: CSSProperties = { transitionDelay: `${delay}ms` };
  return (
    <Tag ref={ref} data-shown={shown} style={style} className={cn("reveal", className)}>
      {children}
    </Tag>
  );
}

export function CountUp({ to, suffix = "", duration = 1800 }: { to: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [val, setVal] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / duration);
        setVal(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration]);
  return (
    <span ref={ref}>
      {val}
      {suffix}
    </span>
  );
}

export function Eyebrow({ children, center = false, light = false }: { children: ReactNode; center?: boolean; light?: boolean }) {
  return (
    <p className={cn("flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-accent", center && "justify-center", light && "text-primary")}>
      <span className="h-px w-8 bg-gold-gradient" />
      {children}
      {center && <span className="h-px w-8 bg-gold-gradient" />}
    </p>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="#top" className="group flex items-center gap-3">
      <span className="relative grid h-11 w-11 place-items-center rounded-full bg-gold-gradient shadow-gold transition-transform duration-500 group-hover:rotate-[20deg]">
        <svg viewBox="0 0 32 32" className="h-6 w-6 text-espresso" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M5 21c4-1 7-4 9-9 1 4 4 7 8 8M9 24c3-.5 6-2 7.5-5 1.5 3 4 4.5 7.5 5" strokeLinecap="round" />
          <circle cx="16" cy="9" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      </span>
      <span className="leading-none">
        <span className={cn("block text-[17px] font-semibold tracking-[0.34em]", light ? "text-gold-gradient" : "text-foreground")}>ELITE</span>
        <span className={cn("mt-1.5 block text-[8.5px] font-medium tracking-[0.42em]", light ? "text-espresso-foreground/60" : "text-accent")}>PRIVATE CHAUFFEURS</span>
      </span>
    </a>
  );
}
