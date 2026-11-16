import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { img } from './data';
import { cn } from '@/lib/utils';
import { GlassPricing } from './GlassPricing';
import hotel from '@/assets/hero-glass-hotel-soft-branded.jpg';

const words = ['composed.', 'on time.', 'in style.', 'unhurried.'];
const slides = [
  { src: hotel, alt: 'Mercedes-Benz outside a contemporary hotel' },
  { src: img.airport, alt: 'Executive car for an airport transfer' },
  { src: img.heroChauffeur, alt: 'Chauffeur and executive car beside Southbank' },
  { src: img.luggage, alt: 'Silver executive vehicle beside the Yarra' },
];

export function Hero() {
  const [word, setWord] = useState(0);
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const textTimer = setInterval(() => setWord(w => (w + 1) % words.length), 2600);
    const photoTimer = setInterval(() => setSlide(s => (s + 1) % slides.length), 5200);
    return () => { clearInterval(textTimer); clearInterval(photoTimer); };
  }, []);

  return <section id="top" aria-label="Yarra Executive Cars" className="glass-main-hero relative isolate overflow-hidden bg-secondary">
    <div className="glass-slideshow overflow-hidden" aria-live="off">
      {slides.map((image, i) => <img key={image.src} src={image.src} alt={image.alt} loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'auto'} className={cn('absolute inset-0 h-full w-full object-cover object-center transition-[transform,opacity] duration-[1400ms] ease-out', slide === i ? 'translate-y-0 opacity-100' : 'translate-y-16 opacity-0')} />)}
    </div>
    <div className="hero-photo-overlay absolute inset-0 -z-10" />
    <div className="glass-hero-layout relative mx-auto grid max-w-[1400px] gap-8 px-5 pb-8 md:px-9 lg:min-h-[740px] lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16">
      <div className="glass-hero-left flex min-w-0 flex-col justify-between">
        <div className="glass-hero-copy">
          <p className="chip">Yarra Executive Cars and Chauffeurs</p>
          <h1 className="glass-arrive mt-7 font-medium leading-[1.03]">
            <span className="block">Arrive</span>
            <span className="relative block h-[1.25em] overflow-hidden"><span key={word} className="glass-changing-word absolute left-0 top-0 block whitespace-nowrap font-serif-italic text-primary">{words[word]}</span></span>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-foreground">Career chauffeurs and immaculate late-model cars for the boardroom, the runway and every quiet moment in between.</p>
          <div className="mt-7 flex flex-wrap gap-4">
            <Button asChild className="h-12 gap-4 px-5 text-base"><Link to="/booking">Arrange your journey<ArrowUpRight /></Link></Button>
            <Button asChild variant="outline" className="h-12 gap-4 border-primary/40 bg-background/90 px-5 text-base"><Link to="/fleet">Explore the fleet<ArrowUpRight /></Link></Button>
          </div>
        </div>
        <div className="glass-photo-controls flex w-fit items-center gap-4 text-primary" role="group" aria-label="Background photos">
          <Button variant="ghost" size="icon" aria-label="Previous background photo" onClick={() => setSlide(s => (s + slides.length - 1) % slides.length)} className="glass-photo-arrow h-9 w-9 rounded-full"><ChevronLeft /></Button>
          <div className="flex items-center gap-1">{slides.map((image, i) => <Button key={image.src} variant="ghost" size="icon" aria-label={`Show background photo ${i + 1}`} aria-pressed={slide === i} onClick={() => setSlide(i)} className="glass-photo-dot h-8 w-7 rounded-full p-0"><span className={cn('h-1.5 w-1.5 rounded-full transition-all duration-300', slide === i ? 'bg-primary ring-1 ring-primary ring-offset-4 ring-offset-background' : 'bg-primary/30')} /></Button>)}</div>
          <Button variant="ghost" size="icon" aria-label="Next background photo" onClick={() => setSlide(s => (s + 1) % slides.length)} className="glass-photo-arrow h-9 w-9 rounded-full"><ChevronRight /></Button>
        </div>
      </div>
      <div id="book" className="glass-hero-planner w-full scroll-mt-28"><div id="glass-fare-planner" className="scroll-mt-28"><GlassPricing /></div></div>
    </div>
  </section>;
}
