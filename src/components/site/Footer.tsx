import { Link } from "@tanstack/react-router";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo, Reveal } from "./Reveal";
import { brand, contact } from "./data";
import { servicePages } from "./service-pages";
import { RiverMotion } from "./RiverMotion";
import { FooterEnquiry } from "./FooterEnquiry";
import cards from "@/assets/payment-card-marks.webp.asset.json";
import mcafee from "@/assets/mcafee.webp.asset.json";
import australian from "@/assets/australian-owned.webp.asset.json";
import transport from "@/assets/victoria-transport.webp.asset.json";

export function Footer() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-secondary/60">
      <RiverMotion className="absolute inset-x-0 bottom-0 h-36" />
      <div className="mx-auto max-w-[1400px] px-5 py-16 md:px-10 md:py-24">
        <Reveal className="relative grid items-center gap-8 overflow-hidden rounded-2xl border border-border bg-[linear-gradient(120deg,var(--card),color-mix(in_oklch,var(--champagne)_45%,var(--background)))] p-8 shadow-soft md:grid-cols-[1fr_auto] md:p-12">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-gold-glow/30 blur-3xl" />
          <div className="relative"><p className="text-base font-medium text-secondary-foreground">Your next chapter starts here</p><h2 className="mt-4 text-4xl font-medium leading-tight md:text-6xl">Where shall we <span className="font-serif-italic text-accent">take you?</span></h2><p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">Tell us where and when. your chauffeur takes care of everything else.</p></div>
          <Button asChild size="lg" className="gold-finish group relative h-14 justify-between gap-6 rounded-full px-7 text-primary-foreground shadow-soft transition-transform hover:-translate-y-0.5"><Link to="/booking">Arrange your journey<span className="grid h-8 w-8 place-items-center rounded-full bg-background/70 transition-transform group-hover:rotate-45"><ArrowUpRight className="h-4 w-4" /></span></Link></Button>
        </Reveal>
        <div className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
          <div><Logo /><p className="mt-5 max-w-xs text-base leading-relaxed text-muted-foreground">An elevated way to travel. Private chauffeurs, considered details and a memorable arrival.</p></div>
          <div><h3 className="mb-5 text-base font-semibold">Our services</h3><ul className="space-y-3">{servicePages.map((s) => <li key={s.title}><Link to={s.to} className="text-base text-muted-foreground transition-colors hover:text-accent">{s.title}</Link></li>)}</ul></div>
          <div><h3 className="mb-5 text-base font-semibold">Explore</h3><ul className="space-y-3 text-base text-muted-foreground"><li><Link to="/fleet" className="hover:text-accent">The Fleet</Link></li><li><Link to="/contact" className="hover:text-accent">Contact Us</Link></li><li><Link to="/experience" className="hover:text-accent">The Yarra experience</Link></li><li><Link to="/services/luxury-melbourne-airport-transfers" className="hover:text-accent">Airport transfers</Link></li><li><Link to="/faq" className="hover:text-accent">Frequently asked questions</Link></li></ul></div>
          <div className="min-w-0 border-l-2 border-primary pl-6"><h3 className="text-base font-semibold">A personal conversation</h3><a href={`mailto:${contact.email}`} className="mt-5 block break-words text-base text-accent">{contact.email}</a><p className="mt-4 text-base text-muted-foreground">Chauffeur reservations</p><a href={`mailto:${contact.bookingsEmail}`} className="mt-2 block break-words text-base text-accent">{contact.bookingsEmail}</a><a href={`tel:${contact.phone}`} className="mt-3 block text-base text-muted-foreground">{contact.phone}</a><Link to="/hourly-hire" className="mt-4 block text-base text-primary">Hourly Chauffeur Hire</Link><Link to="/prestige-chauffeur" className="mt-3 block text-base text-primary">Prestige Chauffeur Enquiries</Link></div>
        </div>
        <div className="grid gap-6 border-t border-border py-10 lg:grid-cols-[1fr_1.4fr] lg:items-center"><div><h3 className="text-2xl font-medium">Quick <span className="font-serif-italic text-primary">enquiry.</span></h3><p className="mt-3 max-w-sm text-base text-muted-foreground">Leave a short message and our team will reply by email.</p></div><FooterEnquiry /></div>
        <div className="grid items-center gap-8 border-t border-border py-9 md:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div><p className="mb-4 text-base text-muted-foreground">Major credit cards</p><img src={cards.url} alt="Cirrus, Maestro, American Express, Visa and Mastercard" className="h-auto w-full max-w-[260px]" loading="lazy" /></div>
          <div className="flex items-center gap-3"><img src={mcafee.url} alt="McAfee" className="h-16 w-16 object-contain" loading="lazy" /><p className="text-base text-muted-foreground">Secure & protected<br />bookings</p></div>
          <div className="flex items-center gap-3"><img src={australian.url} alt="Australian owned and operated" className="h-16 w-16 object-contain" loading="lazy" /><p className="text-base text-muted-foreground">Australian owned<br />& operated</p></div>
          <div><img src={transport.url} alt="Victoria Department of Transport" className="h-16 w-full max-w-[190px] object-contain" loading="lazy" /><p className="mt-2 text-base text-muted-foreground">Accredited service provider</p></div>
        </div>
        <Reveal variant="mask" className="border-y border-border py-9 md:py-12"><div className="grid grid-cols-5 text-center font-serif text-7xl leading-none text-accent md:text-[150px] lg:text-[200px]" aria-label="Yarra">{"YARRA".split("").map((letter, i) => <span key={i} className="transition-transform duration-500 hover:-translate-y-2">{letter}</span>)}</div><p className="mt-5 text-center text-base text-muted-foreground">Executive Cars · Private Chauffeur Services</p></Reveal>
        <Link to="/image-attributions" className="mt-6 inline-block text-base text-muted-foreground underline">Photography</Link>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4"><p className="text-base text-muted-foreground">© {new Date().getFullYear()} {brand}. All rights reserved.</p><Button asChild variant="outline" size="icon" className="rounded-full"><a href="#top" aria-label="Back to top"><ArrowUp /></a></Button></div>
      </div>
    </footer>
  );
}
