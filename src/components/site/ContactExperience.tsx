import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Check, CheckCircle2, LoaderCircle, Phone, MoveLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { contactSchema, enquiryTypes, type ContactInput } from "@/lib/contact-schema";
import { submitContact } from "@/lib/contact.functions";
import riverside from "@/assets/yarra-riverside-chauffeur.jpg";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Reveal } from "./Reveal";
import { RiverMotion } from "./RiverMotion";
import { cn } from "@/lib/utils";

export function ContactExperience() {
  const [step, setStep] = useState(0);
  const [reference, setReference] = useState("");
  const [failure, setFailure] = useState("");
  const send = useServerFn(submitContact);
  const { register, handleSubmit, trigger, watch, reset, formState: { errors, isSubmitting } } = useForm<ContactInput>({ resolver: zodResolver(contactSchema), defaultValues: { name: "", email: "", phone: "", message: "", enquiry_type: "Journey enquiry" } });
  const kind = watch("enquiry_type");
  const message = watch("message");
  const submit = handleSubmit(async data => {
    setFailure("");
    try { const result = await send({ data }); setReference(result.reference); }
    catch (error) { setFailure(error instanceof Error ? error.message : "Your enquiry could not be saved. Please try again."); }
  });
  const inputClass = "mt-3 w-full border-b border-border bg-transparent pb-3 text-lg text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-primary";
  return <main id="top" className="font-sans text-foreground antialiased"><Header />
    <section className="relative overflow-hidden px-5 pb-12 pt-36 md:px-9 lg:pt-48"><RiverMotion className="absolute inset-x-0 bottom-0 h-20" /><div className="relative mx-auto max-w-[1300px]"><Reveal><p className="text-base font-medium text-primary">Contact Us</p><h1 className="mt-5 text-5xl font-medium leading-tight md:text-7xl">A conversation.<br /><span className="font-serif-italic text-primary">A beautiful beginning.</span></h1><p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">Tell us what you have in mind. Your next arrival, a busy working day or something a little different.</p></Reveal></div></section>
    <section className="px-5 pb-20 pt-10 md:px-9 md:pb-28"><div className="mx-auto grid max-w-[1300px] gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
      <aside><Reveal variant="mask"><img src={riverside} alt="Chauffeur welcoming a guest beside an executive car" width={1536} height={1024} className="aspect-[4/5] w-full rounded-lg object-cover object-[65%_center]" /></Reveal><div className="mt-6 border-b border-border pb-6"><div className="flex items-center justify-between gap-4"><p className="flex items-center gap-2 text-base text-primary"><Phone className="h-5 w-5" />Speak with Yarra</p><Link to="/about" className="inline-flex items-center gap-2 text-base">Meet Yarra<ArrowUpRight className="h-5 w-5" /></Link></div><p className="mt-4 text-2xl font-medium text-primary">+61 0 0000 0000</p><p className="mt-2 text-base text-muted-foreground">Temporary number. Please use the enquiry form.</p></div><p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">Private journeys. Business travel. Airport arrivals. One thoughtful conversation to bring it all together.</p></aside>
      <div className="min-w-0 py-3 lg:pt-8">
        {reference ? <div aria-live="polite" className="flex min-h-[480px] flex-col justify-center"><CheckCircle2 className="h-12 w-12 text-primary" strokeWidth={1.3} /><h2 className="mt-7 text-4xl font-medium">Your enquiry is with us.</h2><p className="mt-5 text-lg text-muted-foreground">Thank you for getting in touch with Yarra Executive Cars.</p><p className="mt-6 border-y border-border py-5 text-base">Enquiry reference <strong className="ml-3 text-primary">{reference}</strong></p><Button variant="outline" className="mt-8 w-fit" onClick={() => { setReference(""); setStep(0); reset(); }}>Send another enquiry<ArrowRight /></Button></div> : <>
          <div className="flex items-center justify-between gap-4 border-b border-border pb-6"><p className="text-base font-medium text-primary">A note to Yarra</p><div className="flex items-center gap-3" aria-label={`Step ${step + 1} of 2`}><span className={cn("grid h-8 w-8 place-items-center rounded-full border text-base",step===0 ? "border-primary bg-primary text-primary-foreground":"border-primary text-primary")} >{step===1 ? <Check className="h-4 w-4" /> : "1"}</span><span className="h-px w-8 bg-border" /><span className={cn("grid h-8 w-8 place-items-center rounded-full border text-base",step===1 ? "border-primary bg-primary text-primary-foreground":"border-border text-muted-foreground")}>2</span></div></div>
          <form onSubmit={submit} noValidate className="mt-8">
            <div hidden={step!==0}><h2 className="text-3xl font-medium md:text-4xl">How can we help?</h2><fieldset className="mt-7"><legend className="mb-3 text-base text-muted-foreground">Your enquiry</legend><div className="grid gap-2 sm:grid-cols-3">{enquiryTypes.map(type => <label key={type} className={cn("relative flex cursor-pointer items-center gap-2 border-b-2 py-4 text-base transition-colors",kind===type ? "border-primary text-primary":"border-border text-muted-foreground")}><input type="radio" value={type} {...register("enquiry_type")} className="h-4 w-4 accent-primary" />{type}</label>)}</div></fieldset>
              <label className="mt-8 block text-base">Your name <span className="text-muted-foreground">*</span><input {...register("name")} autoComplete="name" maxLength={100} placeholder="Full name" className={inputClass} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error":undefined} /></label>{errors.name && <p id="name-error" role="alert" className="mt-2 text-base text-destructive">{errors.name.message}</p>}
              <label className="mt-7 block text-base">Email address <span className="text-muted-foreground">*</span><input {...register("email")} type="email" autoComplete="email" maxLength={255} placeholder="you@example.com" className={inputClass} aria-invalid={!!errors.email} /></label>{errors.email && <p role="alert" className="mt-2 text-base text-destructive">{errors.email.message}</p>}
              <label className="mt-7 block text-base">Phone <span className="text-muted-foreground">(optional)</span><input {...register("phone")} type="tel" autoComplete="tel" maxLength={30} placeholder="Your contact number" className={inputClass} aria-invalid={!!errors.phone} /></label>{errors.phone && <p role="alert" className="mt-2 text-base text-destructive">{errors.phone.message}</p>}
              <Button type="button" size="lg" className="mt-9 h-14 w-full justify-between rounded-md px-6 text-base" onClick={async () => { if (await trigger(["name","email","phone"])) setStep(1); }}>Your message<ArrowRight /></Button>
            </div>
            <div hidden={step!==1}><h2 className="text-3xl font-medium md:text-4xl">The details are yours.</h2><p className="mt-4 text-base leading-relaxed text-muted-foreground">For a journey, include your date, pick-up, destination and passenger numbers. For anything else, tell us what you need.</p><label className="mt-8 block text-base">Your message <span className="text-muted-foreground">*</span><textarea {...register("message")} maxLength={2000} rows={7} placeholder="Hello Yarra, I would like to enquire about…" className="mt-4 w-full resize-y rounded-md border border-border bg-secondary/40 p-5 text-lg leading-relaxed outline-none focus:border-primary" aria-invalid={!!errors.message} /></label><div className="mt-2 flex justify-between gap-4"><span className="text-base text-destructive" role={errors.message ? "alert":undefined}>{errors.message?.message}</span><span className="shrink-0 text-base text-muted-foreground">{message.length}/2000</span></div>
              <p className="mt-6 text-base leading-relaxed text-muted-foreground">We use these details to respond to your enquiry.</p>{failure && <p role="alert" className="mt-4 text-base text-destructive">{failure}</p>}
              <div className="mt-8 flex flex-wrap gap-3"><Button type="button" variant="outline" className="h-14 rounded-md px-5 text-base" disabled={isSubmitting} onClick={() => setStep(0)}><MoveLeft />Back</Button><Button type="submit" size="lg" disabled={isSubmitting} className="h-14 flex-1 justify-between rounded-md px-6 text-base">{isSubmitting ? "Sending your note":"Send enquiry"}{isSubmitting ? <LoaderCircle className="animate-spin" />:<ArrowUpRight />}</Button></div>
            </div>
          </form>
        </>}
      </div>
    </div></section><Footer /></main>;
}