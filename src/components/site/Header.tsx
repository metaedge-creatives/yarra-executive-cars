import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ArrowRight, Menu, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Logo } from "./Reveal";
import { img } from "./data";
import { navigation } from "./navigation";

const links = navigation.map(link => ({ ...link, image: link.to === "/fleet" ? img.rolls : img.corporate }));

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
      <header className={cn("fixed inset-x-0 top-0 z-50 border-b border-border bg-background/95 backdrop-blur-xl transition-shadow duration-500", scrolled && "shadow-soft")}>
        <div className="relative mx-auto flex max-w-[1600px] items-stretch justify-between lg:min-h-[112px]">
          <div className="flex shrink-0 items-center border-primary/20 px-5 py-4 md:px-8 lg:border-r lg:px-9"><Logo /></div>
          <nav aria-label="Main navigation" className="hidden min-w-0 flex-1 grid-cols-4 content-center gap-x-4 gap-y-1 px-7 py-3 lg:grid xl:gap-x-7 xl:px-10">
            {navigation.map(link => <Link key={link.to} to={link.to} activeOptions={{ exact: true }} activeProps={{ className: "text-primary [&_span]:translate-x-2 [&_svg]:opacity-100" }} inactiveProps={{ className: "text-foreground" }} className="group relative flex min-h-10 items-center justify-between gap-2 border-b border-border/60 py-2 text-base font-medium transition-colors hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><span className="transition-transform duration-300 group-hover:translate-x-2 motion-reduce:transition-none">{link.label}</span><ArrowUpRight className="h-4 w-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"/></Link>)}
          </nav>
          <div className="flex shrink-0 items-stretch">
            <Button asChild title="Reserve a journey" className="group hidden h-auto w-36 flex-col items-start justify-between rounded-none border-l border-primary/20 bg-primary px-6 py-5 text-primary-foreground hover:bg-primary/90 lg:flex xl:w-40"><Link to="/booking"><ArrowUpRight className="h-7 w-7 self-end transition-transform duration-300 group-hover:rotate-45"/><span className="text-left text-base font-medium leading-snug">Reserve<br/>a journey</span></Link></Button>
            <Dialog.Trigger asChild><Button variant="ghost" className="h-auto w-16 rounded-none border-l border-border bg-secondary/60 px-4 hover:bg-secondary lg:hidden" aria-label="Open menu"><Menu className="h-6 w-6" /></Button></Dialog.Trigger>
          </div>
        </div>
        <div ref={bar} className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-primary" style={{ transform: "scaleX(0)" }} />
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
                {links.map((l, i) => <Link key={l.label} to={l.to} activeOptions={{ exact: true }} activeProps={{ className: "text-primary" }} onClick={() => setOpen(false)} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} className="group flex items-center gap-4 border-b border-border py-4"><span className="flex-1 text-2xl font-medium transition-all duration-300 group-hover:translate-x-2 group-hover:text-accent md:text-4xl">{l.label}</span><ArrowUpRight className="h-5 w-5 text-accent transition-transform group-hover:rotate-45" /></Link>)}
              </nav>
              <Button asChild className="mt-8 h-12 justify-between rounded-none"><Link to="/booking" onClick={() => setOpen(false)}>Plan your next journey<ArrowRight /></Link></Button>
            </div>
            <div className="relative hidden min-h-[550px] overflow-hidden md:block">
              {links.map((l, i) => <img key={l.label} src={l.image} alt="" className={cn("absolute inset-0 h-full w-full object-cover transition-all duration-700", active === i ? "scale-100 opacity-100" : "scale-105 opacity-0")} />)}
              <div className="absolute inset-x-5 bottom-5 bg-background/95 p-6 backdrop-blur-xl"><p className="text-base text-accent">Yarra Executive Cars</p><p className="mt-3 text-2xl font-medium">{links[active]?.label}</p></div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
