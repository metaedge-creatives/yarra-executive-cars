import { useState, type FormEvent, type ReactNode } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { ArrowUpRight, CheckCircle2, Crown, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { bookingSchema, type BookingInput } from '@/lib/booking-schema';
import { BOOKING_PAYMENT_CHOICES } from '@/lib/payment-methods';
import { submitBooking } from '@/lib/booking.functions';
import { useCaptcha } from "@/components/site/Captcha";

import { vehicleModels } from '@/lib/vehicle-preferences';
import { needsBespokeQuote } from '@/lib/vehicle-preferences';

export type PlannedJourney = {
  mode: 'Point-to-point' | 'Hourly hire';
  journey: 'One way journey' | 'Return journey';
  pickup: string; destination: string; hours: number;
  vehicle: string; vehicleModel?: string | undefined;
  estimatedFare?: number | undefined; distanceKm?: number | undefined;
};

const control = 'mt-2 h-11 w-full min-w-0 rounded-md border border-border bg-background px-3 text-base outline-none transition-colors focus:border-primary';
const aud = (n: number) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(n);

/** Book (or, for Rolls-Royce and Range Rover, enquire) straight from a calculated fare. */
export function BookNowDialog({ plan, disabled, className, children }: { plan: PlannedJourney; disabled?: boolean; className?: string; children?: ReactNode }) {
  const send = useServerFn(submitBooking);
  const captcha = useCaptcha("book_now");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');
  const [color, setColor] = useState('No preference');
  const enquiry = needsBespokeQuote(plan.vehicle, plan.vehicleModel);
  const journey = plan.mode === 'Hourly hire' ? 'Hourly' : plan.journey === 'Return journey' ? 'Return' : 'One way';
  const label = enquiry ? 'Send enquiry' : 'Book now';

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? '').trim();
    const candidate = {
      journey, pickup: plan.pickup, destination: journey === 'Hourly' ? '' : plan.destination, pickupKind: /airport/i.test(plan.pickup) ? 'Airport' : 'Address',
      date: get('date'), time: get('time'), returnDate: get('returnDate'), returnTime: get('returnTime'), hours: plan.hours, stops: [], flight: get('flight'),
      vehicle: plan.vehicle, vehicleModel: get('vehicleModel') || undefined, preferredColor: color, customColor: get('customColor'), passengers: get('passengers'), luggage: get('luggage'), childSeats: get('childSeats') || '0',
      name: get('name'), email: get('email'), phone: get('phone'), otherPassenger: false, passengerName: '', passengerPhone: '',
      payment: enquiry ? 'Discuss with team' : get('payment'), notes: get('notes'),
      ...(plan.estimatedFare !== undefined ? { estimatedFare: plan.estimatedFare } : {}), ...(plan.distanceKm !== undefined ? { distanceKm: plan.distanceKm } : {}),
    };
    const parsed = bookingSchema.safeParse(candidate);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Please complete the form.'); return; }
    if (captcha.enabled && !captcha.token) { setError('Please complete the security check.'); return; }
    setBusy(true); setError('');
    try { const r = await send({ data: { ...parsed.data, captchaToken: captcha.token, captchaForm: 'book_now', formSource: 'book_now' } }); setReference(r.reference); }
    catch (err) { captcha.reset(); setError(err instanceof Error ? err.message : 'Your request could not be sent. Please try again.'); }
    finally { setBusy(false); }
  }

  return <Dialog open={open} onOpenChange={o => { setOpen(o); if (!o) { setReference(''); setError(''); } }}>
    <Button type="button" disabled={disabled} onClick={() => setOpen(true)} className={className}>{children ?? <>{label}<ArrowUpRight /></>}</Button>
    <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto font-sans">
      {reference ? <div className="py-6 text-center"><CheckCircle2 className="mx-auto h-12 w-12 text-primary" /><DialogTitle className="mt-5 text-3xl font-medium">{enquiry ? 'Enquiry received.' : 'Request received.'}</DialogTitle><DialogDescription className="mx-auto mt-3 max-w-md text-base leading-relaxed">Booking number <strong className="text-foreground">{reference}</strong>. {enquiry ? 'Our prestige team will confirm availability and send your booking and payment details.' : 'Our team will confirm your chauffeur and send your confirmation shortly. This is a request, not yet a confirmed reservation.'}</DialogDescription><Button className="mt-7" onClick={() => setOpen(false)}>Done</Button></div> : <>
        <DialogHeader><p className="flex items-center gap-2 text-base font-medium text-primary">{enquiry && <Crown className="h-4 w-4" />}{enquiry ? 'Prestige enquiry' : 'Book this journey'}</p><DialogTitle className="text-3xl font-medium">{enquiry ? <>Your {plan.vehicleModel || 'prestige car'}, <span className="font-serif-italic text-primary">personally arranged.</span></> : <>Almost there. <span className="font-serif-italic text-primary">A few details.</span></>}</DialogTitle><DialogDescription className="min-w-0 text-base">{enquiry ? 'Rolls-Royce and Range Rover journeys start with an enquiry. We confirm the car, then send your booking and secure payment link.' : 'Your route and car are already saved. Add your travel time and contact details.'}</DialogDescription></DialogHeader>
        <div className="rounded-lg border border-border bg-secondary/50 p-4 text-base"><p className="break-words"><span className="text-muted-foreground">From</span> {plan.pickup}</p><p className="mt-1 break-words"><span className="text-muted-foreground">{journey === 'Hourly' ? 'Hire' : 'To'}</span> {journey === 'Hourly' ? `${plan.hours} hours` : plan.destination}</p><p className="mt-1"><span className="text-muted-foreground">Car</span> {plan.vehicleModel || plan.vehicle}{plan.estimatedFare !== undefined && <> · <strong className="text-primary">{aud(plan.estimatedFare)}</strong> <span className="text-sm text-muted-foreground">excl. GST estimate</span></>}</p></div>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <label className="min-w-0 text-base">Preferred model<select name="vehicleModel" defaultValue={plan.vehicleModel || ''} className={control}><option value="">Any available model</option>{(vehicleModels[plan.vehicle as BookingInput["vehicle"]] ?? []).map(model => <option key={model}>{model}</option>)}</select></label>
          <label className="min-w-0 text-base">Preferred colour<select value={color} onChange={e => setColor(e.target.value)} className={control}>{['No preference','Black','White','Custom'].map(c => <option key={c}>{c}</option>)}</select></label>
          {color === 'Custom' && <label className="min-w-0 text-base sm:col-span-2">Custom colour<input name="customColor" required maxLength={60} className={control} /></label>}
          <label className="min-w-0 text-base">Pick-up date<input name="date" type="date" required className={control} /></label>
          <label className="min-w-0 text-base">Pick-up time<input name="time" type="time" required className={control} /></label>
          {journey === 'Return' && <><label className="min-w-0 text-base">Return date<input name="returnDate" type="date" required className={control} /></label><label className="min-w-0 text-base">Return time<input name="returnTime" type="time" required className={control} /></label></>}
          <label className="min-w-0 text-base">Passengers<input name="passengers" type="number" min={1} max={7} defaultValue={1} required className={control} /></label>
          <label className="min-w-0 text-base">Luggage<input name="luggage" type="number" min={0} max={10} defaultValue={1} required className={control} /></label>
          <label className="min-w-0 text-base">Full name<input name="name" autoComplete="name" required maxLength={100} className={control} /></label>
          <label className="min-w-0 text-base">Phone<input name="phone" type="tel" autoComplete="tel" required maxLength={30} className={control} /></label>
          <label className="min-w-0 text-base sm:col-span-2">Email<input name="email" type="email" autoComplete="email" required maxLength={255} className={control} /></label>
          <label className="min-w-0 text-base">Flight number · optional<input name="flight" maxLength={20} className={control} /></label>
          {enquiry ? <input type="hidden" name="payment" value="Discuss with team" /> : <label className="min-w-0 text-base">Payment preference<select name="payment" defaultValue="Card" className={control}>{BOOKING_PAYMENT_CHOICES.map(p => <option key={p}>{p}</option>)}</select></label>}
          <label className="min-w-0 text-base sm:col-span-2">{enquiry ? 'Occasion and requests' : 'Notes · optional'}<textarea name="notes" maxLength={2000} rows={3} className={`${control} h-auto py-2`} placeholder={enquiry ? 'Occasion, vehicle preferences and travel timings' : 'Anything our chauffeur should know'} /></label>
          {error && <p role="alert" className="text-base text-destructive sm:col-span-2">{error}</p>}
          {captcha.widget && <div className="sm:col-span-2">{captcha.widget}</div>}<Button type="submit" disabled={busy} className="h-auto min-h-12 justify-between whitespace-normal py-3 text-left text-base sm:col-span-2">{busy ? <><span>Sending...</span><LoaderCircle className="animate-spin" /></> : <>{enquiry ? 'Send prestige enquiry' : 'Send booking request'}<ArrowUpRight /></>}</Button>
        </form>
      </>}
    </DialogContent>
  </Dialog>;
}
