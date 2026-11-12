import { useEffect, useRef, useState, type ElementType, type ReactNode, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

function useInView<T extends HTMLElement>(threshold = 0.15) {
  const ref = useRef<T | null>(null);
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
      { threshold, rootMargin: "0px 0px -60px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, shown };
}

export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
  variant = "fade",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: ElementType;
  variant?: "fade" | "mask" | "none";
}) {
  const { ref, shown } = useInView<HTMLElement>();
  const style: CSSProperties = { transitionDelay: `${delay}ms` };
  return (
    <Tag
      ref={ref}
      data-shown={shown}
      style={style}
      className={cn("group/rv", variant === "fade" && "reveal", className)}
    >
      {variant === "mask" ? <div data-shown={shown} className="reveal-mask">{children}</div> : children}
    </Tag>
  );
}

/** Headline whose words rise out of a mask, staggered, when scrolled into view. */
export function SplitWords({ text, className, italic = [] as string[], delay = 0 }: { text: string; className?: string; italic?: string[]; delay?: number }) {
  const { ref, shown } = useInView<HTMLSpanElement>(0.3);
  return (
    <span ref={ref} className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="-mb-[0.1em] inline-block overflow-hidden pb-[0.22em] align-bottom">
          <span
            className={cn(
              "inline-block transition-transform duration-[1100ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]",
              shown ? "translate-y-0" : "translate-y-[110%]",
              italic.includes(w.replace(/[.,]/g, "")) && "font-serif-italic text-accent text-[1.1em]",
            )}
            style={{ transitionDelay: `${delay + i * 70}ms` }}
          >
            {w}&nbsp;
          </span>
        </span>
      ))}
    </span>
  );
}

export function CountUp({ to, suffix = "", decimals = 0, duration = 1600 }: { to: number; suffix?: string; decimals?: number; duration?: number }) {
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
        const k = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        setVal(to * k);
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
      {val.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}

export function Eyebrow({ children, n, center = false, light = false }: { children: ReactNode; n?: string; center?: boolean; light?: boolean }) {
  return (
    <div className={cn("flex items-center gap-3", center && "justify-center")}>
      {n && <span className={cn("mono text-[11px]", light ? "text-espresso-foreground/50" : "text-muted-foreground")}>({n})</span>}
      <span className="chip">{children}</span>
    </div>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="#top" className="group flex items-center gap-3" aria-label="Yarra Executive Cars home">
      <svg viewBox="0 0 40 40" className={cn("h-10 w-10 transition-transform duration-700 group-hover:rotate-[360deg]", light ? "text-primary" : "text-accent")} fill="none" stroke="currentColor">
        <circle cx="20" cy="20" r="18.5" strokeWidth="1" />
        <circle cx="20" cy="20" r="15" strokeWidth="0.5" strokeDasharray="1 2.2" />
        <path d="M13 11l7 9 7-9M20 20v9" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M11 31c3-1.6 6-1.6 9 0s6 1.6 9 0" strokeWidth="1.1" strokeLinecap="round" />
      </svg>
      <span className="leading-none">
        <span className={cn("block text-[19px] font-semibold tracking-[0.32em]", light ? "text-espresso-foreground" : "text-foreground")}>YARRA</span>
        <span className={cn("mono mt-1.5 block text-[8.5px] tracking-[0.3em]", light ? "text-primary" : "text-accent")}>Executive Cars</span>
      </span>
    </a>
  );
}

/** Small square-arrow button used as the signature call to action. */
export function ArrowSquare({ className }: { className?: string }) {
  return (
    <span className={cn("grid h-7 w-7 place-items-center rounded-[4px] bg-primary text-primary-foreground transition-transform duration-300 group-hover:translate-x-1", className)}>
      <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 6h8M6.5 2.5L10 6l-3.5 3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </span>
  );
}
