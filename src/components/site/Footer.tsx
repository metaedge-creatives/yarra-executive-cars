import { ArrowUp, ArrowUpRight, Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./Reveal";
import { contact, fleet, services } from "./data";

export function Footer() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-espresso text-espresso-foreground">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[800px] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-6 pt-20 md:px-8">
        {/* Newsletter / contact row */}
        <div className="grid gap-10 border-b border-espresso-foreground/10 pb-16 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-primary">Reservations open 24/7</p>
            <h2 className="mt-4 text-4xl font-medium leading-[1.05] tracking-[-0.03em] md:text-5xl">
              Let's plan your <span className="font-serif-italic text-gold-gradient text-[1.12em]">next journey</span>
            </h2>
          </div>
          <form className="flex rounded-full border border-espresso-foreground/15 bg-espresso-foreground/5 p-1.5" onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder="Your email for offers & updates" className="min-w-0 flex-1 bg-transparent px-5 text-sm outline-none placeholder:text-espresso-foreground/40" />
            <button className="group flex items-center gap-2 rounded-full bg-gold-gradient px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-foreground">Subscribe <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" /></button>
          </form>
        </div>

        <div className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo light />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-espresso-foreground/60">Premium private chauffeurs for corporate travel, airport transfers, weddings and special occasions — fixed fares, immaculate cars, career chauffeurs.</p>
            <div className="mt-7 flex gap-3">
              {[Instagram, Facebook, Linkedin].map((I, i) => (
                <a key={i} href="#" aria-label="Social link" className="grid h-11 w-11 place-items-center rounded-full border border-espresso-foreground/15 text-espresso-foreground/80 transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground"><I className="h-4 w-4" /></a>
              ))}
            </div>
          </div>
          <FooterCol title="Services" items={services.slice(0, 6).map((s) => s.title)} href="#services" />
          <FooterCol title="Fleet" items={fleet.map((f) => f.name)} href="#fleet" />
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.3em] text-primary">Contact</h3>
            <ul className="mt-6 space-y-5 text-sm">
              <li><a href={`tel:${contact.phone}`} className="flex items-start gap-3 transition-colors hover:text-primary"><Phone className="mt-0.5 h-4 w-4 text-primary" />{contact.phone}</a></li>
              <li><a href={`mailto:${contact.email}`} className="flex items-start gap-3 transition-colors hover:text-primary"><Mail className="mt-0.5 h-4 w-4 text-primary" />{contact.email}</a></li>
              <li className="flex items-start gap-3 text-espresso-foreground/70"><MapPin className="mt-0.5 h-4 w-4 text-primary" />{contact.address}</li>
            </ul>
            <a href="#book" className="group mt-8 inline-flex items-center gap-3 rounded-full bg-gold-gradient py-1.5 pl-6 pr-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-foreground">
              Book now <span className="grid h-8 w-8 place-items-center rounded-full bg-espresso text-primary transition-transform duration-500 group-hover:rotate-45"><ArrowUpRight className="h-4 w-4" /></span>
            </a>
          </div>
        </div>

        <p aria-hidden className="pointer-events-none select-none text-center text-[22vw] font-semibold leading-[0.8] tracking-[-0.06em] text-espresso-foreground/[0.04] lg:text-[17rem]">ELITE</p>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-espresso-foreground/10 py-7 text-xs text-espresso-foreground/50 md:flex-row">
          <p>© {new Date().getFullYear()} Elite Private Chauffeurs. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-primary">Privacy</a>
            <a href="#" className="hover:text-primary">Terms</a>
            <a href="#top" aria-label="Back to top" className="grid h-10 w-10 place-items-center rounded-full bg-gold-gradient text-primary-foreground transition-transform hover:-translate-y-1"><ArrowUp className="h-4 w-4" /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, items, href }: { title: string; items: string[]; href: string }) {
  return (
    <div>
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.3em] text-primary">{title}</h3>
      <ul className="mt-6 space-y-3.5 text-sm text-espresso-foreground/70">
        {items.map((i) => (
          <li key={i}><a href={href} className="group inline-flex items-center gap-2 transition-colors hover:text-primary"><span className="h-px w-0 bg-primary transition-all duration-300 group-hover:w-4" />{i}</a></li>
        ))}
      </ul>
    </div>
  );
}
