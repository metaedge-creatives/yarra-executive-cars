import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, ArrowRight, ChevronDown, Menu, X, Phone, Mail, Facebook, Instagram, Linkedin } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Logo } from "./Reveal";
import { img, contact } from "./data";
import { navigation } from "./navigation";
import { servicePages } from "./service-pages";
import { PageMotion } from "./PageMotion";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";

const links = navigation.map(link => ({ ...link, image: link.to === "/fleet" ? img.rolls : img.corporate }));

export function Header() {
  const isHome = useRouterState({ select: state => state.location.pathname === '/' });
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [reservationOpen, setReservationOpen] = useState(false);
  const [active, setActive] = useState(0);
  const bar = useRef<HTMLDivElement>(null);
  const headerEl = useRef<HTMLElement>(null);
  const contactBar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 30);
      const h = contactBar.current?.offsetHeight ?? 0;
      if (headerEl.current) headerEl.current.style.transform = `translateY(-${Math.min(window.scrollY, h)}px)`;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <PageMotion />
      <header ref={headerEl} data-reservation-open={reservationOpen} data-over-hero={isHome && !scrolled} className={cn("site-header fixed inset-x-0 top-0 z-50 border-b border-border bg-background/95 backdrop-blur-xl transition-shadow duration-500", scrolled && "shadow-soft")}>
        <div ref={contactBar} className="header-contact-bar border-b border-border bg-primary text-primary-foreground">
          <div className="mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-1 sm:flex sm:justify-between md:px-8">
            <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-1 text-base">
              <span title="Temporary phone number" className="inline-flex items-center gap-2"><Phone className="h-4 w-4" /><span>{contact.phone}</span></span>
              <a href={`mailto:${contact.email}`} className="inline-flex min-w-0 items-center gap-2 hover:underline"><Mail className="h-4 w-4 shrink-0" /><span className="break-all">{contact.email}</span></a>
            </div>
            <div className="flex shrink-0 items-center gap-1" aria-label="Social accounts pending">{[{name:'Facebook',Icon:Facebook},{name:'Instagram',Icon:Instagram},{name:'LinkedIn',Icon:Linkedin}].map(({name,Icon})=><Button key={name} variant="ghost" size="icon" disabled title={`${name} link coming soon`} aria-label={`${name} link coming soon`} className="h-8 w-8 rounded-full text-primary-foreground disabled:opacity-70"><Icon className="h-4 w-4" /></Button>)}</div>
          </div>
        </div>
        <div className="relative mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 py-4 md:px-8 lg:min-h-[100px] header-layout lg:gap-4">
          <div className="header-logo header-brand-lockup relative shrink-0 py-2 pl-3 pr-6"><span aria-hidden="true" className="header-brand-line absolute bottom-0 left-0 top-0 w-px bg-primary/40"/><Logo /></div>
          <nav aria-label="Main navigation" className="header-nav ml-auto hidden min-w-0 flex-1 flex-wrap items-center justify-end gap-x-5 gap-y-1 lg:flex xl:gap-x-8">
            {navigation.map(link => link.to === "/services" ? <ServicesDropdown key={link.to}/> : <Link key={link.to} to={link.to} activeOptions={{ exact: true }} activeProps={{ className: "text-primary after:scale-x-100" }} inactiveProps={{ className: "text-foreground" }} className="text-base font-medium transition-colors hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">{link.label}</Link>)}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <div className="relative flex h-12 w-12 justify-end lg:h-14 lg:w-14" onMouseEnter={() => setReservationOpen(true)} onMouseLeave={() => setReservationOpen(false)}>
              <Button asChild title="Reserve your journey" aria-label="Reserve your journey" data-expanded={reservationOpen} className="header-reservation absolute right-0 rounded-full p-0 text-base" onFocus={() => setReservationOpen(true)} onBlur={() => setReservationOpen(false)}><Link to="/booking"><span className="reservation-label">Reserve your journey</span><ArrowUpRight className="reservation-arrow h-6 w-6 shrink-0" /></Link></Button>
            </div>
            <Dialog.Trigger asChild><Button variant="ghost" size="icon" className="h-11 w-11 rounded-full lg:hidden" aria-label="Open menu"><Menu className="h-6 w-6" /></Button></Dialog.Trigger>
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
              <div className="mt-3 md:hidden"><ServicesDropdown onSelect={() => setOpen(false)} /></div>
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

function ServicesDropdown({ onSelect }: { onSelect?: () => void }) {
  return <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="h-auto gap-2 rounded-none px-0 py-[15px] text-base font-medium hover:bg-transparent hover:text-primary data-[state=open]:text-primary">Services<ChevronDown className="h-4 w-4 transition-transform duration-300 [[data-state=open]_&]:rotate-180"/></Button></DropdownMenuTrigger><DropdownMenuContent align="center" sideOffset={18} collisionPadding={16} className="z-[90] w-[min(790px,calc(100vw-32px))] rounded-lg p-4 shadow-soft md:p-6"><DropdownMenuItem asChild className="group grid grid-cols-[minmax(0,1fr)_auto] gap-5 rounded-md bg-secondary/60 p-4 text-base focus:bg-secondary focus:text-foreground"><Link to="/services" onClick={onSelect}><span className="min-w-0"><span className="block text-lg font-medium text-primary">All services</span><span className="mt-1 block text-base text-muted-foreground">A journey for every part of your day.</span></span><ArrowUpRight className="h-6 w-6 text-primary transition-transform group-hover:rotate-45"/></Link></DropdownMenuItem><DropdownMenuSeparator className="my-5"/><div className="grid gap-x-6 gap-y-5 md:grid-cols-3">{['City travel','Business','Airport & hotel'].map(category=><div key={category}><p className="mb-3 px-3 text-base font-semibold text-primary">{category}</p>{servicePages.filter(s=>s.category===category).map(service=><DropdownMenuItem key={service.to} asChild className="group mb-1 grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-md p-3 text-base leading-snug focus:bg-secondary focus:text-foreground"><Link to={service.to} onClick={onSelect}><span className="min-w-0">{service.title}</span><ArrowUpRight className="h-4 w-4 shrink-0 text-primary opacity-50 transition-transform group-hover:translate-x-1 group-focus:opacity-100"/></Link></DropdownMenuItem>)}</div>)}</div></DropdownMenuContent></DropdownMenu>;
}
