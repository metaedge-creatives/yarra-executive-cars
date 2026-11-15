import { useRef } from 'react';
import { ArrowDownRight, Check } from 'lucide-react';
import { BookingExperience } from './BookingExperience';
import { Reveal } from './Reveal';
import { useScrollFrame } from './motion';
import welcome from '@/assets/silver-southbank-grounded-branded.jpg';

export function HomeBooking() {
  const section = useRef<HTMLElement | null>(null);
  const photo = useRef<HTMLImageElement | null>(null);
  useScrollFrame(section, (progress) => {
    if (photo.current) photo.current.style.transform = `translate3d(0,${(progress - .5) * 24}px,0)`;
  }, 'view');
  return <section ref={section} id="home-booking" className="home-reservation scroll-mt-32 overflow-hidden border-y border-border bg-background px-5 py-16 md:px-9 md:py-24">
    <div className="mx-auto grid max-w-[1400px] items-start gap-12 lg:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)] lg:gap-16">
      <div className="min-w-0 lg:sticky lg:top-32">
        <Reveal><p className="text-base font-medium text-primary">Your private travel concierge</p>
          <h2 className="mt-5 text-4xl font-medium leading-tight md:text-5xl">Your plans.<br/><span className="font-serif-italic text-primary">Our attention.</span></h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">From the first pick-up to your final arrival, make room for a journey that feels entirely yours.</p>
        </Reveal>
        <Reveal delay={120}><div className="reservation-photo group relative mt-9 aspect-[4/3] overflow-hidden rounded-md"><img ref={photo} src={welcome} alt="Silver executive car and chauffeur beside the Yarra" loading="lazy" className="h-full w-full object-cover"/></div></Reveal>
        <Reveal delay={180}><div className="mt-7 flex items-center justify-between gap-6 border-b border-border pb-6"><div className="space-y-3 text-base text-muted-foreground"><p className="flex items-center gap-3"><Check className="h-5 w-5 text-primary"/>Personal journey preferences</p><p className="flex items-center gap-3"><Check className="h-5 w-5 text-primary"/>Reviewed by our team</p></div><ArrowDownRight aria-hidden className="h-12 w-12 shrink-0 text-primary" strokeWidth={1}/></div></Reveal>
      </div>
      <Reveal delay={160} className="min-w-0"><BookingExperience compact /></Reveal>
    </div>
  </section>;
}