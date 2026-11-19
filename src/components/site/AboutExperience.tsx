import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, BriefcaseBusiness, HeartHandshake, MapPin, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import riverside from "@/assets/yarra-southbank-grounded-branded.jpg";
import arrival from "@/assets/yarra-welcome-grounded.jpg";
import { img } from "./data";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Reveal, SplitWords } from "./Reveal";
import { RiverMotion } from "./RiverMotion";

const values = [
  { icon: HeartHandshake, title: "A personal welcome", text: "A warm greeting, a helping hand and the space to settle in. Thoughtful service begins before the journey does." },
  { icon: ShieldCheck, title: "Quiet professionalism", text: "Discretion and considered attention, whether you are preparing for a meeting or switching off after a flight." },
  { icon: BriefcaseBusiness, title: "Travel on your terms", text: "An airport arrival, a full day of meetings or a private occasion. Your journey should fit your plans." },
];

export function AboutExperience() {
  return <main id="top" className="font-sans text-foreground antialiased">
    <Header />
    <section className="relative mt-20 min-h-[650px] overflow-hidden lg:mt-32 lg:min-h-[660px]" aria-labelledby="about-title">
      <img src={riverside} alt="Chauffeur welcoming a business traveller beside an executive car in a Yarra River-inspired Melbourne setting" width={1536} height={1024} className="absolute inset-0 h-full w-full object-cover object-[65%_center] md:object-center" fetchPriority="high" />
      <div className="absolute inset-0 bg-gradient-to-t from-espresso/90 via-espresso/10 to-transparent" />
      <div className="relative mx-auto flex min-h-[650px] max-w-[1400px] flex-col justify-end px-5 pb-12 pt-16 text-espresso-foreground md:px-9 lg:min-h-[660px]">
        <Reveal><p className="text-base font-medium">About us</p><h1 id="about-title" className="mt-4 max-w-2xl text-[2.4rem] sm:text-5xl font-medium leading-[1.08] md:text-7xl">Yarra Executive Cars</h1><p className="mt-5 max-w-xl text-xl leading-relaxed text-espresso-foreground/90">A personal approach.<br /><span className="font-serif-italic text-3xl">A more considered journey.</span></p></Reveal>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-espresso-foreground/30 pt-6">
          <p className="flex items-center gap-2 text-base"><MapPin className="h-5 w-5" />Nationwide chauffeur journeys</p>
          <a href="#our-approach" className="group inline-flex items-center gap-3 text-base">The Yarra approach<ArrowDown className="h-5 w-5 transition-transform group-hover:translate-y-1" /></a>
        </div>
      </div>
    </section>

    <section id="our-approach" className="relative scroll-mt-40 overflow-hidden px-5 py-20 md:px-9 md:py-28">
      <RiverMotion className="absolute inset-x-0 bottom-0 h-20" />
      <div className="relative mx-auto grid max-w-[1300px] gap-10 lg:grid-cols-[.55fr_1.45fr]">
        <Reveal><p className="flex items-center gap-3 text-base font-medium text-primary"><span className="h-px w-10 bg-primary" />Our story</p></Reveal>
        <div><h2 className="max-w-4xl text-4xl font-medium leading-tight md:text-5xl"><SplitWords text="Good service is felt in the details." italic={["details"]} /></h2><Reveal delay={150}><div className="mt-8 grid gap-6 text-lg leading-relaxed text-muted-foreground md:grid-cols-2"><p>Yarra Executive Cars began in 2021 with a simple idea: business travel should feel personal, not rushed. The journey between an airport, a hotel and a meeting deserved the same care as the appointment itself.</p><p>That idea shapes our approach today. From corporate journeys and airport transfers to private chauffeur hire, we focus on clear arrangements, a thoughtful welcome and travel that fits your plans.</p></div></Reveal></div>
      </div>
    </section>

    <section className="bg-secondary px-5 py-20 md:px-9 md:py-28">
      <div className="mx-auto grid max-w-[1300px] items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal variant="mask"><img src={arrival} alt="Professional chauffeur holding the door and briefcase for a business traveller beside the river" loading="lazy" width={1024} height={1280} className="aspect-[4/5] w-full rounded-lg object-cover" /></Reveal>
        <div><Reveal><p className="text-base font-medium text-primary">People before the itinerary</p><h2 className="mt-5 text-4xl font-medium leading-tight md:text-5xl">More than a car.<br /><span className="font-serif-italic text-primary">A welcome.</span></h2><p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">The door held open. The luggage taken care of. A quiet moment between appointments. These are the small gestures that turn transport into a genuinely personal service.</p></Reveal>
          <div className="mt-8">{values.map((value, i) => <Reveal key={value.title} delay={i * 100} className="flex gap-5 border-t border-border py-6"><value.icon className="mt-1 h-6 w-6 shrink-0 text-primary" strokeWidth={1.4} /><div><h3 className="text-xl font-medium">{value.title}</h3><p className="mt-2 text-base leading-relaxed text-muted-foreground">{value.text}</p></div></Reveal>)}</div>
        </div>
      </div>
    </section>

    <section className="px-5 py-20 md:px-9 md:py-28">
      <div className="mx-auto max-w-[1300px]">
        <div className="flex flex-wrap items-end justify-between gap-8"><Reveal><p className="text-base font-medium text-primary">From riverside to runway</p><h2 className="mt-5 max-w-2xl text-4xl font-medium leading-tight md:text-5xl">Part of your <span className="font-serif-italic text-primary">journey.</span></h2></Reveal><Reveal className="max-w-md text-lg leading-relaxed text-muted-foreground">Our name takes its inspiration from the Yarra. Our journeys connect your business commitments, personal plans and next arrival.</Reveal></div>
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {[{ title: "For the working day", text: "Meetings, corporate arrivals and private chauffeur hire, with room to focus between destinations.", image: riverside, alt: "Yarra riverside-inspired chauffeur welcome" }, { title: "For the next arrival", text: "Airport and hotel transfers that bring a calmer beginning and a more comfortable end to your trip.", image: img.airport, alt: "Chauffeur waiting beside a luxury car and private jet" }].map((item, i) => <Reveal key={item.title} delay={i * 120}><Link to="/services" className="group block"><div className="overflow-hidden rounded-lg"><img src={item.image} alt={item.alt} loading="lazy" width={1536} height={1024} className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105" /></div><h3 className="mt-6 flex items-center justify-between gap-5 text-2xl font-medium">{item.title}<ArrowUpRight className="shrink-0 text-primary" /></h3><p className="mt-3 max-w-lg text-base leading-relaxed text-muted-foreground">{item.text}</p></Link></Reveal>)}
        </div>
      </div>
    </section>

    <section className="relative overflow-hidden border-y border-border bg-secondary px-5 py-20 text-center md:py-28"><RiverMotion className="absolute inset-x-0 bottom-0 h-28" /><Reveal className="relative mx-auto max-w-3xl"><p className="text-base font-medium text-primary">Your next journey</p><h2 className="mt-5 text-4xl font-medium leading-tight md:text-6xl">Arrive with a little<br /><span className="font-serif-italic text-primary">more ease.</span></h2><p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">An executive car, a personal welcome and a journey shaped around you.</p><div className="mt-9 flex flex-wrap justify-center gap-4"><Button asChild size="lg" className="h-14 gap-5 rounded-md px-7 text-base"><Link to="/booking">Arrange your journey<ArrowUpRight /></Link></Button><Button asChild variant="outline" size="lg" className="h-14 rounded-md px-7 text-base"><Link to="/fleet">Discover The Fleet</Link></Button></div></Reveal></section>
    <Footer />
  </main>;
}