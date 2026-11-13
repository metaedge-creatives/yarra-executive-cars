import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ArrowRight, Menu, X, ChevronDown } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Logo } from "./Reveal";
import { img, services } from "./data";

const links = [
  { label: "Our services", href: "/#services", image: img.corporate, detail: "Every journey, thoughtfully arranged." },
  { label: "The Fleet", href: "/fleet", image: img.rolls, detail: "A collection made for exceptional arrivals." },
  { label: "The experience", href: "/#journey", image: img.interior, detail: "Your time. Your space. Your chauffeur." },
  { label: "Airport transfers", href: "/#airport", image: img.airport, detail: "From touchdown to your destination." },
  { label: "Good to know", href: "/#faq", image: img.luggage, detail: "The details, taken care of." },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 30);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <header className={cn("header-finish fixed inset-x-0 top-0 z-50 border-b border-border backdrop-blur-xl transition-all duration-500", scrolled && "shadow-soft")}>
        <div className={cn("relative mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-5 transition-all md:px-8", scrolled ? "py-3" : "py-5")}>
          <Logo />
          <nav aria-label="Main navigation" className="header-nav hidden items-center gap-3 rounded-md border border-border bg-card/60 px-3 lg:flex xl:gap-5 xl:px-5">
            <a href="/" className="text-base transition-colors hover:text-accent">Home</a>
            <div className="group relative">
              <a href="/#services" className="flex items-center gap-1.5 py-4 text-base hover:text-accent">Services<ChevronDown className="h-3 w-3 transition-transform group-hover:rotate-180" /></a>
              <div className="invisible absolute left-1/2 top-full w-[540px] -translate-x-1/2 translate-y-2 rounded-lg border border-border bg-card p-5 opacity-0 shadow-luxe transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <p className="mb-3 text-base text-accent">Every journey, thoughtfully arranged</p>
                <div className="grid grid-cols-2 gap-x-5">{services.map((s) => <a key={s.title} href="/#services" className="group/s flex items-center justify-between gap-2 border-b border-border py-3 text-base hover:text-accent">{s.title}<ArrowUpRight className="h-3 w-3 shrink-0 transition-transform group-hover/s:rotate-45" /></a>)}</div>
              </div>
            </div>
            <Link to="/fleet" className="text-base transition-colors hover:text-accent">The Fleet</Link>
            <a href="/#journey" className="text-base transition-colors hover:text-accent">Experience</a>
            <a href="/#airport" className="text-base transition-colors hover:text-accent">Airport Transfer</a>
            <a href="/#contact" className="text-base transition-colors hover:text-accent">Contact</a>
          </nav>
          <div className="flex items-center gap-3 md:gap-5">
            <Button asChild className="gold-finish group hidden h-11 rounded-md border border-primary/30 px-4 text-primary-foreground shadow-soft transition-transform hover:-translate-y-0.5 sm:inline-flex"><a href="/#book">Reserve a journey<ArrowUpRight className="transition-transform group-hover:translate-x-0.5" /></a></Button>
            <Dialog.Trigger asChild><Button variant="ghost" className="h-10 gap-3 px-2 hover:bg-secondary lg:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></Button></Dialog.Trigger>
          </div>
          <div ref={bar} className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-primary" style={{ transform: "scaleX(0)" }} />
        </div>
      </header>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-espresso/40 backdrop-blur-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in data-[state=closed]:fade-out" />
        <Dialog.Content className="fixed inset-0 z-[80] overflow-y-auto bg-background text-foreground focus:outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-top-8 md:inset-5 md:rounded-lg">
          <Dialog.Title className="sr-only">Discover Yarra Executive Cars</Dialog.Title>
          <Dialog.Description className="sr-only">Explore our fleet, chauffeur services and reservations.</Dialog.Description>
          <div className="flex items-center justify-between border-b border-border px-5 py-5 md:px-10"><Logo /><Dialog.Close asChild><Button variant="outline" size="icon" aria-label="Close menu" className="rounded-full"><X /></Button></Dialog.Close></div>
          <div className="grid md:min-h-[calc(100%-100px)] md:grid-cols-[1.1fr_1fr]">
            <div className="flex flex-col px-6 py-8 md:px-12 md:py-10">
              <p className="text-base text-accent">Explore Yarra</p>
              <nav aria-label="Explore navigation" className="mt-5 flex-1">
                {links.map((l, i) => <a key={l.label} href={l.href} onClick={() => setOpen(false)} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} className="group flex items-center gap-4 border-b border-border py-5"><span className="flex-1 text-2xl font-medium transition-all duration-300 group-hover:translate-x-2 group-hover:text-accent md:text-4xl">{l.label}</span><ArrowUpRight className="h-5 w-5 text-accent transition-transform group-hover:rotate-45" /></a>)}
              </nav>
              <Button asChild className="mt-8 h-12 justify-between rounded-none"><a href="/#book" onClick={() => setOpen(false)}>Plan your next journey<ArrowRight /></a></Button>
            </div>
            <div className="relative hidden min-h-[550px] overflow-hidden md:block">
              {links.map((l, i) => <img key={l.label} src={l.image} alt="" className={cn("absolute inset-0 h-full w-full object-cover transition-all duration-700", active === i ? "scale-100 opacity-100" : "scale-105 opacity-0")} />)}
              <div className="absolute inset-x-5 bottom-5 bg-background/95 p-6 backdrop-blur-xl"><p className="text-base text-accent">Yarra Executive Cars</p><p className="mt-3 text-2xl font-medium">{links[active]?.detail}</p></div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
