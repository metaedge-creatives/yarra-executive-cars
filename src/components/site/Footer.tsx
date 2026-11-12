import { ArrowUp, Facebook, Instagram, Linkedin } from "lucide-react";
import { cn } from "@/lib/utils";
import { ArrowSquare, Logo, Reveal } from "./Reveal";
import { brand, contact, fleet, services } from "./data";

function Roll({ children }: { children: string }) {
  return (
    <span className="link-roll">
      <span>{children}</span>
      <span aria-hidden>{children}</span>
    </span>
  );
}

export function Footer() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-espresso text-espresso-foreground">
      <div className="mx-auto max-w-[1400px] px-5 pt-20 md:px-9">
        <a href="#book" className="group flex flex-wrap items-end justify-between gap-6 border-b border-espresso-foreground/10 pb-14">
          <span>
            <span className="mono block text-[11px] text-primary">Reservations open 24/7</span>
            <span className="mt-4 block text-[clamp(44px,6.5vw,110px)] font-medium leading-[0.92] tracking-[-0.05em] transition-transform duration-700 group-hover:translate-x-3">
              Book your <span className="font-serif-italic text-primary">journey</span>
            </span>
          </span>
          <span className="grid h-20 w-20 place-items-center rounded-full border border-espresso-foreground/20 text-3xl transition-all duration-500 group-hover:-rotate-45 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground md:h-28 md:w-28">→</span>
        </a>

        <div className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo light />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-espresso-foreground/60">Premium private chauffeurs for corporate travel, airport transfers, weddings and special occasions — fixed fares, immaculate cars and career chauffeurs.</p>
            <form className="mt-8 flex max-w-sm items-center border-b border-espresso-foreground/20 pb-2 focus-within:border-primary" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Email for offers & updates" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-espresso-foreground/40" />
              <button className="group mono flex items-center gap-2 text-[10.5px]" aria-label="Subscribe">Join <ArrowSquare /></button>
            </form>
          </div>
          <Col title="Services" items={services.slice(0, 6).map((s) => s.title)} href="#services" />
          <Col title="Fleet" items={fleet.map((f) => f.name)} href="#fleet" />
          <div>
            <h3 className="mono text-[10.5px] text-primary">Contact</h3>
            <ul className="mt-6 space-y-4 text-sm">
              <li><a href={`tel:${contact.phone}`} className="hover:text-primary"><Roll>{contact.phone}</Roll></a></li>
              <li><a href={`mailto:${contact.email}`} className="hover:text-primary"><Roll>{contact.email}</Roll></a></li>
              <li className="text-espresso-foreground/60">{contact.address}</li>
            </ul>
            <div className="mt-8 flex gap-3">
              {[Instagram, Facebook, Linkedin].map((I, i) => (
                <a key={i} href="#" aria-label="Social link" className="grid h-10 w-10 place-items-center rounded-full border border-espresso-foreground/15 transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:bg-primary hover:text-primary-foreground"><I className="h-4 w-4" /></a>
              ))}
            </div>
          </div>
        </div>

        {/* Giant wordmark: letters rise one by one */}
        <Reveal variant="none" className="flex justify-between overflow-hidden select-none" as="div">
          {"YARRA".split("").map((ch, i) => (
            <span
              key={i}
              aria-hidden
              className="block translate-y-full text-[clamp(90px,21vw,330px)] font-semibold leading-[0.82] tracking-[-0.06em] text-espresso-foreground/[0.06] transition-[transform,color] duration-[1200ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] group-data-[shown=true]/rv:translate-y-0 hover:text-primary/40"
              style={{ transitionDelay: `${i * 90}ms` }}
            >
              {ch}
            </span>
          ))}
        </Reveal>

        <div className="mono flex flex-col items-center justify-between gap-4 border-t border-espresso-foreground/10 py-6 text-[10px] text-espresso-foreground/50 md:flex-row">
          <p>© {new Date().getFullYear()} {brand}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-primary">Privacy</a>
            <a href="#" className="hover:text-primary">Terms</a>
            <a href="#top" aria-label="Back to top" className="grid h-9 w-9 place-items-center rounded-[4px] bg-primary text-primary-foreground transition-transform hover:-translate-y-1"><ArrowUp className="h-4 w-4" /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function Col({ title, items, href }: { title: string; items: string[]; href: string }) {
  return (
    <div>
      <h3 className="mono text-[10.5px] text-primary">{title}</h3>
      <ul className="mt-6 space-y-3 text-sm text-espresso-foreground/75">
        {items.map((i) => (
          <li key={i}><a href={href} className={cn("hover:text-primary")}><Roll>{i}</Roll></a></li>
        ))}
      </ul>
    </div>
  );
}
