import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ArrowRight, Menu, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Logo } from "./Reveal";
import { img } from "./data";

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
      <header className={cn("fixed inset-x-0 top-0 z-50 px-3 transition-all duration-500 md:px-8", scrolled ? "pt-3" : "pt-5")}>
        <div className="relative mx-auto flex max-w-[1440px] items-center justify-between gap-3 overflow-hidden rounded-lg border border-border bg-background/95 px-4 py-3 shadow-soft backdrop-blur-xl md:px-6">
          <Logo />
          <nav aria-label="Main navigation" className="hidden items-center gap-7 xl:flex">
            <a href="/#services" className="text-sm transition-colors hover:text-accent">Services</a>
            <Link to="/fleet" className="text-sm transition-colors hover:text-accent">The Fleet</Link>
            <a href="/#journey" className="text-sm transition-colors hover:text-accent">Experience</a>
            <span className="h-4 w-px bg-border" />
            <span className="text-xs text-muted-foreground">Private chauffeur services</span>
          </nav>
          <div className="flex items-center gap-3 md:gap-5">
            <Button asChild className="hidden h-10 rounded-none bg-primary px-5 text-primary-foreground sm:inline-flex"><a href="/#book">Reserve a journey<ArrowUpRight /></a></Button>
            <Dialog.Trigger asChild><Button variant="ghost" className="h-10 gap-3 px-2 hover:bg-secondary" aria-label="Open menu"><span className="hidden text-sm md:inline">Discover</span><Menu className="h-5 w-5" /></Button></Dialog.Trigger>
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
              <p className="text-xs text-accent">Explore Yarra</p>
              <nav aria-label="Explore navigation" className="mt-5 flex-1">
                {links.map((l, i) => <a key={l.label} href={l.href} onClick={() => setOpen(false)} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} className="group flex items-center gap-4 border-b border-border py-5"><span className="text-xs text-accent">0{i + 1}</span><span className="flex-1 text-2xl font-medium transition-all duration-300 group-hover:translate-x-2 group-hover:text-accent md:text-4xl">{l.label}</span><ArrowUpRight className="h-5 w-5 text-accent transition-transform group-hover:rotate-45" /></a>)}
              </nav>
              <Button asChild className="mt-8 h-12 justify-between rounded-none"><a href="/#book" onClick={() => setOpen(false)}>Plan your next journey<ArrowRight /></a></Button>
            </div>
            <div className="relative hidden min-h-[550px] overflow-hidden md:block">
              {links.map((l, i) => <img key={l.label} src={l.image} alt="" className={cn("absolute inset-0 h-full w-full object-cover transition-all duration-700", active === i ? "scale-100 opacity-100" : "scale-105 opacity-0")} />)}
              <div className="absolute inset-x-5 bottom-5 bg-background/95 p-6 backdrop-blur-xl"><p className="text-xs text-accent">Yarra Executive Cars</p><p className="mt-3 text-2xl font-medium">{links[active]?.detail}</p></div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
