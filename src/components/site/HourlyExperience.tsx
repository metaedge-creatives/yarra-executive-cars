import { Link } from '@tanstack/react-router';
import { ArrowUpRight, Clock3, MapPin, CarFront, Briefcase, ShoppingBag, Users, PartyPopper, Plane, Route as RouteIcon, ShieldCheck, Wifi, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Header } from './Header';
import { Footer } from './Footer';
import { GlassPricing } from './GlassPricing';
import { Reveal } from './Reveal';
import photo from '@/assets/hero-glass-hotel-soft-branded.jpg';
import office from '@/assets/chauffeur-office-arrival-yarra.webp';
import venue from '@/assets/chauffeur-private-venue-yarra.webp';

const uses=[
 {Icon:Briefcase,title:'Business roadshows',text:'Several meetings across the city with one chauffeur waiting between every appointment.'},
 {Icon:Users,title:'Guest and VIP hosting',text:'Look after visiting clients, executives or family with a car that stays at their disposal.'},
 {Icon:ShoppingBag,title:'Shopping and errands',text:'Move between boutiques, appointments and lunch without parking or waiting for rides.'},
 {Icon:PartyPopper,title:'Events and evenings',text:'Dinners, galas, concerts and private functions with a calm ride home at the end.'},
 {Icon:Plane,title:'Airport plus stops',text:'Collect guests from the terminal, stop at the hotel and continue to the office in one booking.'},
 {Icon:RouteIcon,title:'Day tours',text:'A relaxed private day out with your own pace, your own stops and room to change plans.'},
];
const steps=[
 {title:'Choose your hours',text:'Tell us your start time, pick-up address and how many hours you need. Two hours is a comfortable minimum.'},
 {title:'Pick your car',text:'Executive sedans, premium Mercedes-Benz and BMW models, spacious people movers or prestige cars.'},
 {title:'Share your plan',text:'Add the stops you know about. Your chauffeur adapts on the day when plans change.'},
 {title:'Confirm and relax',text:'Our team confirms your booking and final fare. Your chauffeur arrives early and stays with you.'},
];
const included=['Professional, presented chauffeur for the whole booking','Waiting time between stops included','Bottled water, Wi-Fi and device charging','Privacy glass and a quiet, clean cabin','Flexible changes to your itinerary on the day','Clear hourly rate, confirmed before you travel'];
const faq=[
 {q:'What is the minimum booking?',a:'Most hourly bookings start at two hours. Shorter requests can be discussed with our team.'},
 {q:'What happens if I need more time?',a:'Just ask your chauffeur. Extra time is added at the same hourly rate when the car is available.'},
 {q:'Can I add stops during the booking?',a:'Yes. Hourly hire is as directed, so you can add or change stops within your booked time.'},
 {q:'Are prestige cars available by the hour?',a:'Yes. Rolls-Royce, Bentley and Range Rover hourly hire is priced separately and confirmed by our team.'},
];

export function HourlyExperience(){
 return <main id="top"><Header/>
 <section className="relative overflow-hidden pt-40"><img src={photo} alt="Mercedes chauffeur car waiting outside a hotel" width={1536} height={1024} className="absolute inset-0 h-full w-full object-cover"/><div className="absolute inset-0 bg-background/85"/><div className="relative mx-auto grid max-w-[1400px] items-center gap-12 px-5 py-20 md:px-9 lg:grid-cols-[1fr_440px]"><div className="min-w-0"><p className="text-base font-medium text-primary">Yarra Executive Cars · As directed</p><h1 className="mt-5 text-4xl font-medium leading-tight md:text-7xl">Hourly Chauffeur Hire.<br/><span className="font-serif-italic text-primary">Your time. Your itinerary.</span></h1><p className="mt-6 max-w-xl text-lg leading-relaxed md:text-xl">A private chauffeur and car reserved only for you. Ideal for meetings, shopping, guest visits and days with several destinations.</p><div className="mt-8 flex flex-wrap gap-3"><Button asChild className="h-14 gap-4"><Link to="/booking" search={{journey:'Hourly'}}>Book hourly hire<ArrowUpRight/></Link></Button><Button asChild variant="outline" className="h-14 gap-4"><Link to="/fleet">See the fleet<ArrowUpRight/></Link></Button></div><div className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-border pt-6">{[['2 hr','Minimum'],['AUD 95','From per hour'],['24/7','Availability']].map(([a,b])=><div key={b}><p className="text-2xl font-medium text-primary md:text-3xl">{a}</p><p className="mt-1 text-sm text-muted-foreground md:text-base">{b}</p></div>)}</div></div><GlassPricing initialMode="Hourly hire"/></div></section>

 <section className="mx-auto grid max-w-[1400px] gap-9 px-5 py-20 md:grid-cols-3 md:px-9">{[{Icon:Clock3,title:'Time reserved for you',text:'Executive hourly estimates start at AUD 95 excluding GST, with category adjustments.'},{Icon:MapPin,title:'An itinerary of your own',text:'Share your pickup, stops and requested hours. Longer journeys and extras are confirmed in your quotation.'},{Icon:CarFront,title:'Choose your chauffeur car',text:'Mercedes-Benz and BMW executive models, spacious V-Class vehicles and separately priced prestige cars.'}].map(({Icon,title,text},i)=><Reveal key={title} delay={i*90}><article className="border-t border-border pt-6"><Icon className="h-7 w-7 text-primary"/><h2 className="mt-5 text-2xl font-medium">{title}</h2><p className="mt-4 text-base leading-relaxed text-muted-foreground">{text}</p></article></Reveal>)}</section>

 <section className="bg-secondary/50 py-20"><div className="mx-auto max-w-[1400px] px-5 md:px-9"><Reveal><p className="text-base font-medium text-primary">Made for</p><h2 className="mt-3 max-w-3xl text-3xl font-medium leading-tight md:text-5xl">One car, one chauffeur, <span className="font-serif-italic text-primary">as many stops as you need.</span></h2></Reveal><div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{uses.map(({Icon,title,text},i)=><Reveal key={title} delay={i*70}><article className="h-full rounded-lg border border-border bg-background p-7 transition-transform duration-500 hover:-translate-y-1"><Icon className="h-7 w-7 text-primary"/><h3 className="mt-5 text-xl font-medium">{title}</h3><p className="mt-3 text-base leading-relaxed text-muted-foreground">{text}</p></article></Reveal>)}</div></div></section>

 <section className="mx-auto grid max-w-[1400px] items-center gap-12 px-5 py-20 md:px-9 lg:grid-cols-2"><Reveal><img src={office} alt="Chauffeur opening the door at an office arrival" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover"/></Reveal><div><Reveal><p className="text-base font-medium text-primary">How it works</p><h2 className="mt-3 text-3xl font-medium md:text-5xl">Four simple steps</h2></Reveal><ol className="mt-10 space-y-7">{steps.map((s,i)=><Reveal key={s.title} delay={i*80} as="li"><div className="grid grid-cols-[48px_1fr] gap-5"><span className="grid h-12 w-12 place-items-center rounded-full bg-primary text-lg font-medium text-primary-foreground">{i+1}</span><div><h3 className="text-xl font-medium">{s.title}</h3><p className="mt-2 text-base leading-relaxed text-muted-foreground">{s.text}</p></div></div></Reveal>)}</ol></div></section>

 <section className="mx-auto grid max-w-[1400px] items-center gap-12 px-5 pb-20 md:px-9 lg:grid-cols-2"><div className="lg:order-1 order-2"><Reveal><p className="text-base font-medium text-primary">Included every time</p><h2 className="mt-3 text-3xl font-medium md:text-5xl">Everything in one <span className="font-serif-italic text-primary">hourly rate.</span></h2></Reveal><ul className="mt-9 grid gap-4 sm:grid-cols-2">{included.map((t,i)=><Reveal key={t} delay={i*60} as="li"><span className="flex gap-3 text-base leading-relaxed"><Check className="mt-1 h-5 w-5 shrink-0 text-primary"/>{t}</span></Reveal>)}</ul><div className="mt-8 flex flex-wrap gap-5 text-muted-foreground"><span className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-primary"/>Accredited chauffeurs</span><span className="flex items-center gap-2"><Wifi className="h-5 w-5 text-primary"/>Connected cabin</span></div></div><Reveal className="order-1 lg:order-2"><img src={venue} alt="Chauffeur car waiting at a private venue" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover"/></Reveal></section>

 <section className="bg-secondary/50 py-20"><div className="mx-auto max-w-[1000px] px-5 md:px-9"><Reveal><h2 className="text-3xl font-medium md:text-5xl">Hourly hire questions</h2></Reveal><div className="mt-10 divide-y divide-border border-y border-border">{faq.map(f=><details key={f.q} className="group py-6"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium">{f.q}<ArrowUpRight className="h-5 w-5 shrink-0 text-primary transition-transform group-open:rotate-90"/></summary><p className="mt-4 text-base leading-relaxed text-muted-foreground">{f.a}</p></details>)}</div><div className="mt-12 text-center"><Button asChild className="h-14 gap-4"><Link to="/booking" search={{journey:'Hourly'}}>Book your chauffeur by the hour<ArrowUpRight/></Link></Button></div></div></section>
 <Footer/></main>;
}
