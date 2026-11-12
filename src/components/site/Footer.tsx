import { Link } from "@tanstack/react-router";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo, Reveal } from "./Reveal";
import { brand, contact, services } from "./data";
import cards from "@/assets/payment-card-marks.webp.asset.json";
import mcafee from "@/assets/mcafee.webp.asset.json";
import australian from "@/assets/australian-owned.webp.asset.json";
import transport from "@/assets/victoria-transport.webp.asset.json";

export function Footer() {
  return (
    <footer id="contact" className="overflow-hidden bg-background">
      <div className="mx-auto max-w-[1400px] px-5 py-16 md:px-10 md:py-24">
        <Reveal className="grid items-end gap-8 border-b border-border pb-12 md:grid-cols-[1fr_auto]">
          <div><p className="text-xs text-accent">Your next chapter starts here</p><h2 className="mt-5 text-4xl font-medium leading-tight md:text-6xl">Where shall we <span className="font-serif-italic text-accent">take you?</span></h2></div>
          <Button asChild size="lg" className="h-14 justify-between gap-8 rounded-none px-6"><a href="/#book">Arrange your journey<ArrowUpRight /></a></Button>
        </Reveal>
        <div className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
          <div><Logo /><p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">An elevated way to travel. Private chauffeurs, considered details and a memorable arrival.</p></div>
          <div><h3 className="mb-5 text-sm font-semibold">Our services</h3><ul className="space-y-3">{services.slice(0, 5).map((s) => <li key={s.title}><a href="/#services" className="text-sm text-muted-foreground transition-colors hover:text-accent">{s.title}</a></li>)}</ul></div>
          <div><h3 className="mb-5 text-sm font-semibold">Explore</h3><ul className="space-y-3 text-sm text-muted-foreground"><li><Link to="/fleet" className="hover:text-accent">The Fleet</Link></li><li><a href="/#journey" className="hover:text-accent">The Yarra experience</a></li><li><a href="/#airport" className="hover:text-accent">Airport transfers</a></li><li><a href="/#faq" className="hover:text-accent">Frequently asked questions</a></li></ul></div>
          <div className="min-w-0 border-l-2 border-primary pl-6"><h3 className="text-sm font-semibold">A personal conversation</h3><a href={`mailto:${contact.email}`} className="mt-5 block break-words text-sm text-accent">{contact.email}</a><a href={`tel:${contact.phone}`} className="mt-3 block text-sm text-muted-foreground">{contact.phone}</a><p className="mt-3 text-sm text-muted-foreground">{contact.address}</p></div>
        </div>
        <div className="grid items-center gap-8 border-t border-border py-9 md:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div><p className="mb-4 text-xs text-muted-foreground">Major credit cards</p><img src={cards.url} alt="Cirrus, Maestro, American Express, Visa and Mastercard" className="h-auto w-full max-w-[260px]" loading="lazy" /></div>
          <div className="flex items-center gap-3"><img src={mcafee.url} alt="McAfee" className="h-16 w-16 object-contain" loading="lazy" /><p className="text-xs text-muted-foreground">Secure & protected<br />bookings</p></div>
          <div className="flex items-center gap-3"><img src={australian.url} alt="Australian owned and operated" className="h-16 w-16 object-contain" loading="lazy" /><p className="text-xs text-muted-foreground">Australian owned<br />& operated</p></div>
          <div><img src={transport.url} alt="Victoria Department of Transport" className="h-16 w-full max-w-[190px] object-contain" loading="lazy" /><p className="mt-2 text-xs text-muted-foreground">Accredited service provider</p></div>
        </div>
        <Reveal variant="mask" className="border-y border-border py-9 md:py-12"><div className="grid grid-cols-5 text-center font-serif text-7xl leading-none text-accent md:text-[150px] lg:text-[200px]" aria-label="Yarra">{"YARRA".split("").map((letter, i) => <span key={i} className="transition-transform duration-500 hover:-translate-y-2">{letter}</span>)}</div><p className="mt-5 text-center text-xs text-muted-foreground">Executive Cars · Private Chauffeur Services</p></Reveal>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4"><p className="text-xs text-muted-foreground">© {new Date().getFullYear()} {brand}. All rights reserved.</p><Button asChild variant="outline" size="icon" className="rounded-full"><a href="#top" aria-label="Back to top"><ArrowUp /></a></Button></div>
      </div>
    </footer>
  );
}
