import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitQuickEnquiry, quickEnquirySchema } from "@/lib/contact.functions";
import { useCaptcha } from "./Captcha";

/** Small footer enquiry form; saves like the Contact page and follows the footer captcha setting. */
export function FooterEnquiry() {
  const send = useServerFn(submitQuickEnquiry);
  const captcha = useCaptcha("footer");
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [done, setDone] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    const parsed = quickEnquirySchema.safeParse(form);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Please check your details.");
    if (captcha.enabled && !captcha.token) return setError("Please complete the security check.");
    setBusy(true);
    try { await send({ data: { ...parsed.data, captchaToken: captcha.token } }); setDone(true); setForm({ name: "", email: "", message: "" }); }
    catch (err) { captcha.reset(); setError(err instanceof Error ? err.message : "Your message could not be sent."); }
    finally { setBusy(false); }
  }
  const input = "w-full min-w-0 rounded-md border border-border bg-background px-4 py-3 text-base outline-none placeholder:text-muted-foreground/70 focus:border-primary";
  if (done) return <div aria-live="polite" className="flex items-center gap-3 rounded-lg border border-border bg-background/70 p-5"><CheckCircle2 className="h-6 w-6 shrink-0 text-primary" /><p className="text-base">Thank you. Our team will reply by email shortly.</p></div>;
  return <form onSubmit={submit} noValidate className="grid gap-3">
    <div className="grid gap-3 sm:grid-cols-2"><input aria-label="Your name" placeholder="Your name" autoComplete="name" className={input} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /><input aria-label="Email address" type="email" placeholder="Email address" autoComplete="email" className={input} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
    <textarea aria-label="Message" rows={2} placeholder="How can we help?" className={input} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
    {captcha.widget}
    {error && <p role="alert" className="text-base text-destructive">{error}</p>}
    <Button type="submit" disabled={busy} className="h-12 justify-between gap-4 text-base sm:w-fit">{busy ? "Sending..." : "Send message"}<ArrowUpRight /></Button>
  </form>;
}
