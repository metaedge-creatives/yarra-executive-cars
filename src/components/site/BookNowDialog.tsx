import { PaymentDetails } from './PaymentDetails';
import { PayidPayment } from './PayidPayment';
import { usePaymentChoices } from '@/hooks/use-payment-choices';
import type { PaymentInstructions } from '@/lib/payment-instructions';
import { useState, type FormEvent, type ReactNode } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { ArrowUpRight, CheckCircle2, Crown, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { bookingSchema } from '@/lib/booking-schema';
import { submitBooking } from '@/lib/booking.functions';
import { useCaptcha } from "@/components/site/Captcha";
import { BABY_SEAT_OPTIONS, needsBespokeQuote, needsManualQuote, PEOPLE_MOVER_SEATING, PEOPLE_MOVER_SEATING_OPTIONS } from '@/lib/vehicle-preferences';
import { cn } from '@/lib/utils';

export type PlannedJourney = {
  mode: 'Point-to-point' | 'Hourly hire';
  journey: 'One way journey' | 'Return journey';
  pickup: string; destination: string; hours: number;
  vehicle: string; vehicleModel?: string | undefined;
  customModel?: string | undefined;
  seatingCapacity?: (typeof PEOPLE_MOVER_SEATING)[number] | '' | undefined;
  babySeat?: (typeof BABY_SEAT_OPTIONS)[number] | '' | undefined;
  estimatedFare?: number | undefined; distanceKm?: number | undefined;
};

const control = 'mt-2 h-11 w-full min-w-0 rounded-md border border-border bg-background px-3 text-base outline-none transition-colors focus:border-primary';
const aud = (n: number) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(n);

/** Book, request a People Mover quote, or enquire about prestige travel from a calculated journey. */
export function BookNowDialog({ plan, disabled, className, children }: { plan: PlannedJourney; disabled?: boolean; className?: string; children?: ReactNode }) {
  const send = useServerFn(submitBooking);
  const captcha = useCaptcha("book_now");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');
  const [payment, setPayment] = useState<PaymentInstructions | null>(null);
  const [payidToken, setPayidToken] = useState<string | null>(null);
  const paymentChoices = usePaymentChoices();
  const [color, setColor] = useState('No preference');
  const [customModel, setCustomModel] = useState(plan.customModel ?? '');
  const [seatingCapacity, setSeatingCapacity] = useState(plan.seatingCapacity ?? '');
  const quoteRequired = needsManualQuote(plan.vehicle, customModel);
  const prestigeEnquiry = needsBespokeQuote(plan.vehicle, plan.vehicleModel);
  const enquiry = prestigeEnquiry || quoteRequired;
  const journey = plan.mode === 'Hourly hire' ? 'Hourly' : plan.journey === 'Return journey' ? 'Return' : 'One way';
  const label = quoteRequired ? 'Request quote' : prestigeEnquiry ? 'Send enquiry' : 'Book now';

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? '').trim();
    const candidate = {
      journey, pickup: plan.pickup, destination: journey === 'Hourly' ? '' : plan.destination, pickupKind: /airport/i.test(plan.pickup) ? 'Airport' : 'Address',
      date: get('date'), time: get('time'), returnDate: get('returnDate'), returnTime: get('returnTime'), hours: plan.hours, stops: [], flight: get('flight'),
      vehicle: plan.vehicle, vehicleModel: get('vehicleModel') || undefined, customModel, seatingCapacity: get('seatingCapacity'), babySeat: get('babySeat'), preferredColor: color, customColor: get('customColor'), passengers: get('passengers'), luggage: get('luggage'), childSeats: get('childSeats') || '0',
      name: get('name'), email: get('email'), phone: get('phone'), otherPassenger: false, passengerName: '', passengerPhone: '',
      payment: prestigeEnquiry ? 'Discuss with team' : get('payment'), notes: get('notes'),
      ...(!quoteRequired && plan.estimatedFare !== undefined ? { estimatedFare: plan.estimatedFare } : {}), ...(plan.distanceKm !== undefined ? { distanceKm: plan.distanceKm } : {}),
    };
    const parsed = bookingSchema.safeParse(candidate);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Please complete the form.'); return; }
    if (captcha.enabled && !captcha.token) { setError('Please complete the security check.'); return; }
    setBusy(true); setError('');
    try { const r = await send({ data: { ...parsed.data, captchaToken: captcha.token, captchaForm: 'book_now', formSource: 'book_now' } }); setPayment(r.payment); setPayidToken(r.payidToken); setReference(r.reference); }
    catch (err) { captcha.reset(); setError(err instanceof Error ? err.message : 'Your request could not be sent. Please try again.'); }
    finally { setBusy(false); }
  }

  return <Dialog open={open} onOpenChange={o => { setOpen(o); if (o) { setSeatingCapacity(plan.seatingCapacity ?? ''); setCustomModel(plan.customModel ?? ''); } if (!o) { setReference(''); setError(''); } }}>
    <Button type="button" disabled={disabled} onClick={() => setOpen(true)} className={className}>{children ?? <>{label}<ArrowUpRight /></>}</Button>
    <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto font-sans">
      {reference ? <div className="py-6 text-center"><CheckCircle2 className="mx-auto h-12 w-12 text-primary" /><DialogTitle className="mt-5 text-3xl font-medium">{enquiry ? 'Request received.' : 'Request received.'}</DialogTitle><DialogDescription className="mx-auto mt-3 max-w-md text-base leading-relaxed">Booking number <strong className="text-foreground">{reference}</strong>. {quoteRequired ? (plan.vehicle === 'People Mover' ? 'Our team will prepare a manual quotation based on your seating capacity and confirm availability.' : 'Our team will confirm your requested model and email a quotation.') : prestigeEnquiry ? 'Our prestige team will confirm availability and send your booking and payment details.' : 'Our team will confirm your chauffeur and send your confirmation shortly. This is a request, not yet a confirmed reservation.'}</DialogDescription>{payidToken ? <PayidPayment token={payidToken} className="mx-auto mt-5 max-w-md" /> : <PaymentDetails payment={payment} className="mx-auto mt-5 max-w-md" />}<Button className="mt-7" onClick={() => setOpen(false)}>Done</Button></div> : <>
        <DialogHeader><p className="flex items-center gap-2 text-base font-medium text-primary">{prestigeEnquiry && <Crown className="h-4 w-4" />}{quoteRequired ? 'Manual quotation' : prestigeEnquiry ? 'Prestige enquiry' : 'Book this journey'}</p><DialogTitle className="text-3xl font-medium">{quoteRequired ? <>{plan.vehicle === 'People Mover' ? 'Your People Mover' : 'Your requested model'}, <span className="font-serif-italic text-primary">personally quoted.</span></> : prestigeEnquiry ? <>Your {plan.vehicleModel || 'prestige car'}, <span className="font-serif-italic text-primary">personally arranged.</span></> : <>Almost there. <span className="font-serif-italic text-primary">A few details.</span></>}</DialogTitle><DialogDescription className="min-w-0 text-base">{quoteRequired ? (plan.vehicle === 'People Mover' ? 'Your route and seating are saved. Our team will prepare a quotation for the selected capacity.' : 'Your route and model request are saved. Our team will email your quotation.') : prestigeEnquiry ? 'Rolls-Royce journeys start with an enquiry. We confirm the car, then send your booking and secure payment link.' : 'Your route and car are already saved. Add your travel time and contact details.'}</DialogDescription></DialogHeader>
        <div className="rounded-lg border border-border bg-secondary/50 p-4 text-base"><p className="break-words"><span className="text-muted-foreground">From</span> {plan.pickup}</p><p className="mt-1 break-words"><span className="text-muted-foreground">{journey === 'Hourly' ? 'Hire' : 'To'}</span> {journey === 'Hourly' ? `${plan.hours} hours` : plan.destination}</p><p className="mt-1"><span className="text-muted-foreground">Car</span> {plan.vehicleModel || plan.vehicle}{customModel && <> · {customModel}</>}{plan.seatingCapacity && <> · {plan.seatingCapacity}</>}{plan.babySeat && <> · Baby seat: {plan.babySeat}</>}{plan.estimatedFare !== undefined && !quoteRequired && <> · <strong className="text-primary">{aud(plan.estimatedFare)}</strong> <span className="text-sm text-muted-foreground">excl. GST estimate</span></>}{quoteRequired && <> · <strong className="text-primary">Quote Required</strong></>}</p></div>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="vehicleModel" value={plan.vehicleModel || ''} />
          <label className="min-w-0 text-base sm:col-span-2">Any Preferred Model (Optional)<input name="customModel" value={customModel} onChange={event => setCustomModel(event.target.value)} maxLength={100} placeholder="Enter your preferred vehicle model" className={control} /></label>
          <label className="min-w-0 text-base sm:col-span-2">Baby Seat (Optional)<select name="babySeat" defaultValue={plan.babySeat || ''} className={control}><option value="">No baby seat requested</option>{BABY_SEAT_OPTIONS.map(option => <option key={option}>{option}</option>)}</select></label>
          {plan.vehicle === 'People Mover' && <fieldset className="min-w-0 sm:col-span-2"><legend className="text-base">Seating capacity</legend><input type="hidden" name="seatingCapacity" value={seatingCapacity} /><div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">{PEOPLE_MOVER_SEATING_OPTIONS.map(({ value: capacity, label: seatLabel }) => <Button key={capacity} type="button" variant={seatingCapacity === capacity ? 'default' : 'outline'} aria-pressed={seatingCapacity === capacity} onClick={() => setSeatingCapacity(capacity)} className={cn('h-11 min-w-0 whitespace-normal px-2', seatingCapacity === capacity && 'bg-primary text-primary-foreground')}>{seatLabel}</Button>)}</div></fieldset>}
          <p className="text-sm text-muted-foreground sm:col-span-2">Specific model requests may have an additional charge and require a quotation.</p>
          <label className="min-w-0 text-base">Preferred colour<select value={color} onChange={e => setColor(e.target.value)} className={control}>{['No preference','Black','White','Custom'].map(c => <option key={c}>{c}</option>)}</select></label>
          {color === 'Custom' && <label className="min-w-0 text-base">Custom colour<input name="customColor" required maxLength={60} className={control} /></label>}
          <label className="min-w-0 text-base">Pick-up date<input name="date" type="date" required className={control} /></label>
          <label className="min-w-0 text-base">Pick-up time<input name="time" type="time" required className={control} /></label>
          {journey === 'Return' && <><label className="min-w-0 text-base">Return date<input name="returnDate" type="date" required className={control} /></label><label className="min-w-0 text-base">Return time<input name="returnTime" type="time" required className={control} /></label></>}
          <label className="min-w-0 text-base">Passengers<input name="passengers" type="number" min={1} max={plan.vehicle === 'People Mover' ? 16 : 7} defaultValue={1} required className={control} /></label>
          <label className="min-w-0 text-base">Luggage<input name="luggage" type="number" min={0} max={10} defaultValue={1} required className={control} /></label>
          <label className="min-w-0 text-base">Full name<input name="name" autoComplete="name" required maxLength={100} className={control} /></label>
          <label className="min-w-0 text-base">Phone<input name="phone" type="tel" autoComplete="tel" required maxLength={30} className={control} /></label>
          <label className="min-w-0 text-base sm:col-span-2">Email<input name="email" type="email" autoComplete="email" required maxLength={255} className={control} /></label>
          <label className="min-w-0 text-base">Flight number · optional<input name="flight" maxLength={20} className={control} /></label>
          {prestigeEnquiry ? <input type="hidden" name="payment" value="Discuss with team" /> : <label className="min-w-0 text-base">Payment preference<select name="payment" defaultValue="Card" className={control}>{paymentChoices.map(p => <option key={p}>{p}</option>)}</select></label>}
          <label className="min-w-0 text-base sm:col-span-2">{prestigeEnquiry ? 'Occasion and requests' : 'Notes · optional'}<textarea name="notes" maxLength={2000} rows={3} className={`${control} h-auto py-2`} placeholder={prestigeEnquiry ? 'Occasion, vehicle preferences and travel timings' : 'Anything our chauffeur should know'} /></label>
          {error && <p role="alert" className="text-base text-destructive sm:col-span-2">{error}</p>}
          {captcha.widget && <div className="sm:col-span-2">{captcha.widget}</div>}<Button type="submit" disabled={busy} className="h-auto min-h-12 justify-between whitespace-normal py-3 text-left text-base sm:col-span-2">{busy ? <><span>Sending...</span><LoaderCircle className="animate-spin" /></> : <>{quoteRequired ? 'Send quote request' : prestigeEnquiry ? 'Send prestige enquiry' : 'Send booking request'}<ArrowUpRight /></>}</Button>
        </form>
      </>}
    </DialogContent>
  </Dialog>;
}
