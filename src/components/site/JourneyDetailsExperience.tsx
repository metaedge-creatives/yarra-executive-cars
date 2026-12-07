import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowUpRight, MapPin, Route, Clock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatMinutes, JOURNEY_DETAILS_KEY, pricedJourneyDetailsSchema, type JourneyDetails } from '@/lib/journey-details';
import { RouteMap } from './RouteMap';
import { BookNowDialog } from './BookNowDialog';
const aud = (n: number) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(n);
import { Header } from './Header';
import { Footer } from './Footer';
import cabin from '@/assets/hero-glass-hotel-soft-branded.jpg';

export function JourneyDetailsExperience() {
  const [details, setDetails] = useState<JourneyDetails | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(JOURNEY_DETAILS_KEY);
      const result = pricedJourneyDetailsSchema.safeParse(saved ? JSON.parse(saved) : null);
      if (result.success) setDetails(result.data);
    } catch { /* A blocked or invalid session opens the empty journey state. */ }
    setReady(true);
  }, []);

  return <main className="font-sans text-foreground antialiased"><Header />
    <section className="relative overflow-hidden bg-secondary px-5 pb-10 pt-36 md:px-9 lg:pt-40">
      <img src={cabin} alt="Executive Mercedes-Benz at a hotel arrival" className="absolute inset-0 h-full w-full object-cover object-right" />
      <div className="hero-soft-wash absolute inset-0" />
      <div className="relative mx-auto max-w-[1300px]">
        <Button asChild variant="link" className="h-10 px-0 text-base"><Link to="/" hash="book"><ArrowLeft />Back to fare planner</Link></Button>
        <p className="mt-7 text-base font-medium text-primary">Yarra Executive Cars</p>
        <h1 className="mt-4 text-[2.4rem] sm:text-5xl font-medium leading-tight md:text-7xl">Your journey,<br /><span className="font-serif-italic text-primary">in detail.</span></h1>
      </div>
    </section>
    <section className="mx-auto max-w-[1300px] px-5 py-10 md:px-9 md:py-14">
      {!ready ? <p role="status" className="text-lg">Loading your journey…</p> : !details ? <div className="py-8"><h2 className="text-3xl">Start with your journey</h2><p className="mt-4 text-lg text-muted-foreground">Enter your pickup, destination and vehicle preference in the fare planner.</p><Button asChild className="mt-6 h-12 text-base"><Link to="/" hash="book">Plan a journey<ArrowUpRight /></Link></Button></div> : <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-3 text-primary"><Route className="shrink-0" /><h2 className="text-3xl font-medium">Journey overview</h2></div>
          <div className="mt-7 space-y-6 border-l border-primary/30 pl-5">
            <div><p className="flex items-center gap-2 text-base text-muted-foreground"><MapPin className="h-4 w-4" />Pick-up</p><p className="mt-2 break-words text-xl">{details.pickup || 'Pickup not entered'}</p></div>
            <div><p className="flex items-center gap-2 text-base text-muted-foreground">{details.mode === 'Hourly hire' ? <Clock className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}{details.mode === 'Hourly hire' ? 'Hire duration' : 'Destination'}</p><p className="mt-2 break-words text-xl">{details.mode === 'Hourly hire' ? `${details.hours} ${details.hours === 1 ? 'hour' : 'hours'} with your chauffeur` : details.destination || 'Destination not entered'}</p></div>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-6 border-y border-border py-6 sm:grid-cols-3"><div><p className="text-base text-muted-foreground">{details.mode === 'Hourly hire' ? 'Hire time' : 'Distance'}</p><p className="mt-2 text-xl font-medium">{details.mode === 'Hourly hire' ? `${details.hours} ${details.hours === 1 ? 'hour' : 'hours'}` : details.distanceKm !== undefined ? `${details.distanceKm.toFixed(1)} km` : 'Not calculated'}</p></div><div><p className="text-base text-muted-foreground">Travel time</p><p className="mt-2 text-xl font-medium">{details.mode === 'Hourly hire' ? 'As directed' : details.minutes !== undefined ? formatMinutes(details.minutes) : 'Not calculated'}</p></div>{details.mode === 'Point-to-point' && details.distanceKm !== undefined && <div><p className="text-base text-muted-foreground">{details.journey === 'Return journey' ? 'Return distance' : 'Average speed'}</p><p className="mt-2 text-xl font-medium">{details.journey === 'Return journey' ? `${(details.distanceKm * 2).toFixed(1)} km` : details.minutes ? `${Math.round(details.distanceKm / (details.minutes / 60))} km/h` : 'Not available'}</p></div>}</div>
          {details.mode === 'Point-to-point' ? <RouteMap className="mt-8" polyline={details.polyline} mapImage={details.mapImage} pickup={details.pickup} destination={details.destination} /> : <div className="mt-8 rounded-lg border border-border bg-secondary/40 p-6"><Clock className="h-8 w-8 text-primary" /><h3 className="mt-4 text-2xl font-medium">Your chauffeur, for {details.hours} {details.hours === 1 ? 'hour' : 'hours'}</h3><p className="mt-2 text-base leading-relaxed text-muted-foreground">Stops and route are yours to direct. Time beyond the booked hours is charged at the hourly rate.</p></div>}
          {details.options && details.options.length > 0 && <div className="mt-10"><h2 className="text-3xl font-medium">Fares for <span className="font-serif-italic text-primary">every vehicle.</span></h2><p className="mt-3 text-base text-muted-foreground">Same journey, every class in our fleet. Estimates exclude GST.</p><div className="mt-6 grid gap-3 sm:grid-cols-2">{details.options.map(o => { const chosen = o.vehicle === details.vehicle && (!details.vehicleModel || o.models.includes(details.vehicleModel)); return <div key={`${o.vehicle}-${o.models.join()}`} className={`fleet-card rounded-lg border bg-card p-5 ${chosen ? 'border-primary ring-1 ring-primary' : 'border-border'}`}><div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between"><div className="min-w-0 break-words"><p className="text-lg font-medium">{o.vehicle}</p><p className="mt-1 text-base text-muted-foreground">{o.models.join(' or ')}</p></div><p className="shrink-0 text-xl font-medium text-primary">{o.quoteRequired || o.fare === null ? 'Quote Required' : aud(o.fare)}</p></div>{(chosen || o.bespoke || o.quoteRequired) && <p className="mt-3 text-sm text-muted-foreground">{chosen ? 'Your selection' : o.quoteRequired ? '12 to 16 seats, quoted by our team' : 'Prestige tariff, confirmed by our team'}</p>}</div>; })}</div></div>}
          <div className="mt-10"><h2 className="flex items-start gap-3 text-3xl font-medium"><ShieldCheck className="h-7 w-7 shrink-0 text-primary" />Before you confirm</h2><dl className="mt-6 divide-y divide-border text-base leading-relaxed">{[
            ['Vehicle availability', 'Your preference is subject to availability. The vehicle is confirmed with your quotation.'],
            ['Charges and inclusions', 'Confirm waiting time, tolls, airport charges and extra stops with your quotation.'],
            ['Changes and cancellations', 'Request the applicable change and cancellation terms before confirming your journey.'],
            ['Reservation status', 'This planner does not take payment or confirm a reservation. A booking request is reviewed by our team.'],
          ].map(([title, text]) => <div key={title} className="py-5"><dt className="font-medium">{title}</dt><dd className="mt-2 text-muted-foreground">{text}</dd></div>)}</dl></div>
        </div>
        <aside className="self-start border-t-2 border-primary bg-secondary/50 p-6 lg:sticky lg:top-32">
          <p className="text-base text-muted-foreground">Estimated fare</p><p className="mt-3 text-3xl font-medium text-primary">{new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(details.estimatedFare ?? 0)}</p><p className="mt-4 text-base leading-relaxed text-muted-foreground">This estimate is not a confirmed reservation. Confirm inclusions and availability before booking.</p>
          <dl className="mt-7 space-y-5 text-base"><div><dt className="text-muted-foreground">Transfer type</dt><dd className="mt-1 font-medium">{details.mode}</dd></div><div><dt className="text-muted-foreground">Journey type</dt><dd className="mt-1 font-medium">{details.mode === 'Hourly hire' ? 'Hourly hire' : details.journey}</dd></div><div><dt className="text-muted-foreground">Vehicle preference</dt><dd className="mt-1 font-medium">{details.vehicle}{details.vehicleModel ? `, ${details.vehicleModel}` : ''}</dd></div>{details.seatingCapacity && <div><dt className="text-muted-foreground">Seating capacity</dt><dd className="mt-1 font-medium">{details.seatingCapacity}</dd></div>}{details.customModel && <div><dt className="text-muted-foreground">Preferred model</dt><dd className="mt-1 break-words font-medium">{details.customModel}</dd><dd className="mt-1 text-sm text-muted-foreground">Specific model requests may have an additional charge and require a quotation.</dd></div>}{details.babySeat && <div><dt className="text-muted-foreground">Baby seat</dt><dd className="mt-1 font-medium">{details.babySeat}</dd></div>}{details.distanceKm !== undefined && details.mode === 'Point-to-point' && <div><dt className="text-muted-foreground">Route</dt><dd className="mt-1 font-medium">{details.distanceKm.toFixed(1)} km{details.minutes !== undefined ? ` · ${formatMinutes(details.minutes)}` : ''}</dd></div>}</dl>
          <BookNowDialog className="mt-8 h-12 w-full justify-between text-base" plan={{ mode: details.mode, journey: details.journey, pickup: details.pickup, destination: details.destination, hours: details.hours, vehicle: details.vehicle, vehicleModel: details.vehicleModel, customModel: details.customModel, seatingCapacity: details.seatingCapacity || undefined, babySeat: details.babySeat || undefined, estimatedFare: details.estimatedFare, distanceKm: details.distanceKm }} /><Button asChild variant="link" className="mt-3 h-11 w-full text-base"><Link to="/faq">Booking questions<ArrowUpRight /></Link></Button>
        </aside>
      </div>}
    </section><Footer /></main>;
}