import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronDown, Clock, Mail, Menu, Phone, X, Users, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./Reveal";
import { contact, fleet, services, img } from "./data";

const links = [
  { label: "Home", href: "#top" },
  { label: "Services", href: "#services", mega: "services" as const },
  { label: "Fleet", href: "#fleet", mega: "fleet" as const },
  { label: "Airport", href: "#airport" },
  { label: "About", href: "#about" },
  { label: "FAQs", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("Home");

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      {/* Top bar */}
      <div className="hidden bg-espresso text-espresso-foreground md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-2.5 text-[11px] tracking-[0.12em]">
          <span className="flex items-center gap-2 uppercase"><Clock className="h-3.5 w-3.5 text-primary" /> Chauffeured excellence, 24 hours a day</span>
          <div className="flex items-center gap-7">
            <a href={`tel:${contact.phone}`} className="flex items-center gap-2 transition-colors hover:text-primary"><Phone className="h-3.5 w-3.5 text-primary" />{contact.phone}</a>
            <a href={`mailto:${contact.email}`} className="flex items-center gap-2 transition-colors hover:text-primary"><Mail className="h-3.5 w-3.5 text-primary" />{contact.email}</a>
          </div>
        </div>
      </div>

      <header className={cn("sticky top-0 z-50 transition-all duration-500", scrolled ? "py-2" : "py-4")}>
        <div className={cn("mx-auto flex max-w-7xl items-center justify-between gap-6 rounded-full px-4 transition-all duration-500 md:px-6", scrolled ? "mx-3 border border-border bg-background/80 py-2 shadow-soft backdrop-blur-xl lg:mx-auto" : "py-1")}>
          <Logo />

          <nav className="relative hidden items-center gap-1 rounded-full border border-border bg-card/70 p-1.5 shadow-soft backdrop-blur-md xl:flex" onMouseLeave={() => undefined}>
            {links.map((l) => (
              <div key={l.label} className="group static">
                <a
                  href={l.href}
                  onClick={() => setActive(l.label)}
                  className={cn(
                    "relative flex items-center gap-1 rounded-full px-4 py-2.5 text-[12px] font-medium uppercase tracking-[0.14em] transition-all duration-300",
                    active === l.label ? "bg-secondary text-foreground shadow-[inset_0_0_0_1px_var(--border)]" : "text-foreground/65 hover:text-foreground",
                  )}
                >
                  {l.label}
                  {l.mega && <ChevronDown className="h-3 w-3 transition-transform duration-300 group-hover:rotate-180" />}
                  {active === l.label && <span className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-primary" />}
                </a>
                {l.mega && (
                  <div className="invisible absolute left-1/2 top-full z-50 w-[760px] -translate-x-1/2 translate-y-3 pt-4 opacity-0 transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-luxe">
                      {l.mega === "services" ? (
                        <div className="grid grid-cols-[1fr_240px]">
                          <div className="grid grid-cols-2 gap-1 p-4">
                            {services.slice(0, 10).map((s, i) => (
                              <a key={s.title} href="#services" className="group/item flex items-start gap-3 rounded-2xl p-3 transition-colors hover:bg-secondary">
                                <span className="mt-0.5 text-[10px] font-semibold text-accent">{String(i + 1).padStart(2, "0")}</span>
                                <span>
                                  <span className="block text-[13px] font-semibold text-foreground transition-colors group-hover/item:text-accent">{s.title}</span>
                                  <span className="mt-0.5 line-clamp-1 block text-[11.5px] text-muted-foreground">{s.text}</span>
                                </span>
                              </a>
                            ))}
                          </div>
                          <a href="#book" className="group/feat relative block overflow-hidden">
                            <img src={img.airport} alt="Airport chauffeur" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover/feat:scale-110" />
                            <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/20 to-transparent" />
                            <div className="absolute bottom-5 left-5 right-5 text-espresso-foreground">
                              <p className="text-[10px] uppercase tracking-[0.3em] text-primary">Most booked</p>
                              <p className="mt-1 text-lg font-semibold leading-tight">Airport transfers with flight tracking</p>
                              <span className="mt-3 inline-flex items-center gap-1 text-xs text-primary">Get a quote <ArrowUpRight className="h-3.5 w-3.5" /></span>
                            </div>
                          </a>
                        </div>
                      ) : (
                        <div className="grid grid-cols-5 gap-2 p-4">
                          {fleet.map((f) => (
                            <a key={f.name} href="#fleet" className="group/car rounded-2xl p-2 text-center transition-colors hover:bg-secondary">
                              <div className="overflow-hidden rounded-xl bg-secondary">
                                <img src={f.image} alt={f.name} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover/car:scale-110" />
                              </div>
                              <p className="mt-2 text-[12.5px] font-semibold">{f.name}</p>
                              <p className="mt-1 flex items-center justify-center gap-2 text-[10.5px] text-muted-foreground"><Users className="h-3 w-3" />{f.pax}<Briefcase className="ml-1 h-3 w-3" />{f.bags.split(" ")[0]}</p>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a href={`tel:${contact.phone}`} aria-label="Call us" className="hidden h-11 w-11 place-items-center rounded-full border border-border bg-card/70 text-accent transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground md:grid">
              <Phone className="h-4 w-4" />
            </a>
            <a href="#book" className="group hidden items-center gap-3 rounded-full bg-gold-gradient py-1.5 pl-6 pr-1.5 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-primary-foreground shadow-gold transition-[background-position] duration-700 hover:bg-[position:100%_center] sm:flex">
              Book now
              <span className="grid h-8 w-8 place-items-center rounded-full bg-espresso text-primary transition-transform duration-500 group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </a>
            <button aria-label="Open menu" onClick={() => setOpen(true)} className="grid h-11 w-11 place-items-center rounded-full border border-border bg-card text-foreground xl:hidden">
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <div className={cn("fixed inset-0 z-[60] xl:hidden", open ? "pointer-events-auto" : "pointer-events-none")}>
        <div onClick={() => setOpen(false)} className={cn("absolute inset-0 bg-espresso/40 backdrop-blur-sm transition-opacity duration-500", open ? "opacity-100" : "opacity-0")} />
        <aside className={cn("absolute right-0 top-0 flex h-full w-[88%] max-w-sm flex-col bg-background p-7 shadow-luxe transition-transform duration-500", open ? "translate-x-0" : "translate-x-full")}>
          <div className="flex items-center justify-between">
            <Logo />
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full border border-border"><X className="h-5 w-5" /></button>
          </div>
          <nav className="mt-10 flex-1 space-y-1">
            {links.map((l, i) => (
              <a key={l.label} href={l.href} onClick={() => setOpen(false)} style={{ transitionDelay: open ? `${120 + i * 50}ms` : "0ms" }} className={cn("flex items-center justify-between border-b border-border py-4 text-2xl font-medium transition-all duration-500", open ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0")}>
                {l.label}
                <ArrowUpRight className="h-5 w-5 text-accent" />
              </a>
            ))}
          </nav>
          <a href="#book" onClick={() => setOpen(false)} className="mt-6 block rounded-full bg-gold-gradient py-4 text-center text-xs font-semibold uppercase tracking-[0.25em] text-primary-foreground shadow-gold">Book your chauffeur</a>
          <a href={`tel:${contact.phone}`} className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground"><Phone className="h-4 w-4 text-accent" />{contact.phone}</a>
        </aside>
      </div>
    </>
  );
}
