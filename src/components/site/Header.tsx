import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Phone, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ArrowSquare, Logo } from "./Reveal";
import { contact, fleet, services, img } from "./data";

const links = [
  { label: "Services", href: "#services", drop: "services" as const },
  { label: "Fleet", href: "#fleet", drop: "fleet" as const },
  { label: "Experience", href: "#journey" },
  { label: "Airport", href: "#airport" },
  { label: "FAQs", href: "#faq" },
];

const menuImages = [img.corporate, img.rolls, img.interior, img.airport, img.luggage, img.wedding];

function Roll({ children }: { children: string }) {
  return (
    <span className="link-roll">
      <span>{children}</span>
      <span aria-hidden>{children}</span>
    </span>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [hoverSvc, setHoverSvc] = useState(0);
  const [hoverMenu, setHoverMenu] = useState(0);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setScrolled(y > 30);
      setHidden(y > 500 && y > lastY + 2 ? true : y < lastY - 2 ? false : (h) => h);
      lastY = y;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      <div ref={bar} className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left" style={{ transform: "scaleX(0)" }} data-x=" bg-primary" />
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          scrolled ? "border-b border-border bg-background/85 backdrop-blur-xl" : "bg-transparent",
          hidden && !open ? "-translate-y-full" : "translate-y-0",
        )}
      >
        <div className={cn("mx-auto grid max-w-[1400px] grid-cols-[1fr_auto] items-center px-5 transition-all duration-500 md:px-9 lg:grid-cols-[1fr_auto_1fr]", scrolled ? "py-3" : "py-6")}>
          <Logo />

          <nav className="hidden items-center gap-9 lg:flex">
            {links.map((l) => (
              <div key={l.label} className="group relative">
                <a href={l.href} className="mono flex items-center gap-2 py-3 text-[11.5px] text-foreground/80 transition-colors hover:text-foreground">
                  <Roll>{l.label}</Roll>
                  {l.drop && <span className="h-1.5 w-1.5 -translate-y-0.5 rotate-45 border-b-[1.3px] border-r-[1.3px] border-current transition-transform duration-300 group-hover:translate-y-0 group-hover:-rotate-[135deg]" />}
                </a>
                {l.drop && (
                  <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 translate-y-3 pt-3 opacity-0 transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    {l.drop === "services" ? (
                      <div className="grid w-[640px] grid-cols-[1fr_230px] overflow-hidden rounded-xl border border-border bg-card shadow-luxe">
                        <ul className="p-3">
                          {services.map((s, i) => (
                            <li key={s.title}>
                              <a href="#services" onMouseEnter={() => setHoverSvc(i)} className="group/i grid grid-cols-[28px_1fr_16px] items-center rounded-md px-3 py-2.5 text-[13px] transition-all hover:bg-secondary hover:pl-5">
                                <span className="mono text-[10px] text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                                <span className="font-medium">{s.title}</span>
                                <span className="text-accent opacity-0 transition-all group-hover/i:translate-x-1 group-hover/i:opacity-100">→</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                        <div className="relative overflow-hidden bg-secondary">
                          {services.map((s, i) => (
                            <img key={s.title} src={s.image} alt="" loading="lazy" className={cn("absolute inset-0 h-full w-full object-cover transition-all duration-700", i === hoverSvc ? "scale-100 opacity-100" : "scale-110 opacity-0")} />
                          ))}
                          <div className="absolute inset-x-0 bottom-0 bg-espresso/70 p-4 text-espresso-foreground backdrop-blur-sm">
                            <p className="mono text-[10px] text-primary">Service {String(hoverSvc + 1).padStart(2, "0")}</p>
                            <p className="mt-1 text-sm leading-snug">{services[hoverSvc]?.text}</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="w-[380px] overflow-hidden rounded-xl border border-border bg-card p-2 shadow-luxe">
                        {fleet.map((f) => (
                          <a key={f.name} href="#fleet" className="group/i flex items-center gap-4 rounded-md p-2 transition-colors hover:bg-secondary">
                            <span className="h-14 w-20 overflow-hidden rounded-md bg-secondary"><img src={f.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover/i:scale-110" /></span>
                            <span className="flex-1">
                              <span className="block text-[13px] font-semibold">{f.name}</span>
                              <span className="mono block text-[9.5px] text-muted-foreground">{f.pax} pax · {f.bags}</span>
                            </span>
                            <span className="text-accent transition-transform group-hover/i:translate-x-1">→</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-6">
            <a href={`tel:${contact.phone}`} className="mono hidden items-center gap-2 text-[11px] text-foreground/70 transition-colors hover:text-accent xl:flex"><Phone className="h-3.5 w-3.5" />{contact.phone}</a>
            <a href="#book" className="group mono hidden items-center gap-3 text-[11.5px] tracking-[0.16em] sm:flex">
              <Roll>Book a ride</Roll> <ArrowSquare />
            </a>
            <button aria-label="Open menu" onClick={() => setOpen(true)} className="group flex h-10 items-center gap-3 lg:hidden">
              <span className="mono text-[11px]">Menu</span>
              <span className="flex w-6 flex-col gap-1.5"><span className="h-px w-full bg-foreground" /><span className="h-px w-2/3 self-end bg-foreground transition-all group-hover:w-full" /></span>
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen menu (tablet & phone) */}
      <div className={cn("fixed inset-0 z-[80] grid bg-espresso text-espresso-foreground transition-[clip-path] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] md:grid-cols-[1fr_0.8fr]", open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]")}>
        <div className="flex flex-col p-6 md:p-10">
          <div className="flex items-center justify-between">
            <Logo light />
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full border border-espresso-foreground/20 transition-transform hover:rotate-90"><X className="h-5 w-5" /></button>
          </div>
          <nav className="mt-12 flex-1">
            {[{ label: "Home", href: "#top" }, ...links].map((l, i) => (
              <a
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                onMouseEnter={() => setHoverMenu(i % menuImages.length)}
                className="group flex items-baseline gap-4 overflow-hidden border-b border-espresso-foreground/10 py-3"
              >
                <span className="mono text-[10px] text-primary">0{i + 1}</span>
                <span className={cn("block text-4xl font-medium tracking-tight transition-all duration-700 group-hover:translate-x-3 group-hover:text-primary sm:text-5xl", open ? "translate-y-0" : "translate-y-full")} style={{ transitionDelay: open ? `${200 + i * 60}ms` : "0ms" }}>
                  {l.label}
                </span>
              </a>
            ))}
          </nav>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <a href={`tel:${contact.phone}`} className="mono text-xs text-espresso-foreground/70">{contact.phone}</a>
            <a href="#book" onClick={() => setOpen(false)} className="group mono flex items-center gap-3 text-xs">Book a ride <ArrowSquare /></a>
          </div>
        </div>
        <div className="relative hidden overflow-hidden md:block">
          {menuImages.map((m, i) => (
            <img key={i} src={m} alt="" loading="lazy" className={cn("absolute inset-0 h-full w-full object-cover transition-all duration-1000", hoverMenu === i ? "scale-100 opacity-100" : "scale-110 opacity-0")} />
          ))}
          <span className="mono absolute bottom-6 left-6 flex items-center gap-2 text-[11px]"><ArrowUpRight className="h-4 w-4 text-primary" />Available 24/7</span>
        </div>
      </div>
    </>
  );
}
