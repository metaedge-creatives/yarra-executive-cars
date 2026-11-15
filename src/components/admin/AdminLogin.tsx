import { useState } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Eye, EyeOff, ShieldCheck, LockKeyhole, Mail, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { portalAccess } from "@/lib/admin-access";
import arrival from "@/assets/hero-glass-hotel-soft-branded.jpg";

export function AdminLogin() {
  const navigate = useNavigate();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [forgot, setForgot] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      if (forgot) {
        const result = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
        if (result.error) throw result.error;
        setMessage("If this account exists, a password reset link has been sent.");
      } else {
        const result = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (result.error) throw new Error("Incorrect email or password.");
        const access = await portalAccess("/admin/profile");
        await router.invalidate();
        await navigate({ to: access.isAdmin || access.modules.includes("reports") ? "/admin" : "/admin/profile", replace: true });
      }
    } catch (err) {
      if (!forgot) await supabase.auth.signOut();
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally { setBusy(false); }
  }
  return <main className="admin-portal yarra-login">
    <div className="yarra-login-scene" aria-hidden="true">
      <img src={arrival} alt="" fetchPriority="high" />
      <div className="yarra-login-wash" />
    </div>
    <header className="yarra-login-header">
      <Link to="/" aria-label="Yarra Executive Cars home" className="yarra-login-brand">
        <img src="/favicon.svg" alt="" />
        <span><strong>YARRA</strong><span>EXECUTIVE CARS</span></span>
      </Link>
      <Button asChild variant="ghost" className="yarra-login-back"><Link to="/"><ArrowLeft />Back to website</Link></Button>
    </header>
    <div className="yarra-login-editorial" aria-hidden="true">
      <p>THE YARRA STANDARD</p>
      <div>Exceptional journeys.<br /><em>Begin with you.</em></div>
    </div>
    <section className="yarra-login-workspace" aria-labelledby="login-title">
      <div className="yarra-login-intro">
        <span className="yarra-login-key"><LockKeyhole className="size-6" /></span>
        <p className="text-primary">Private portal</p>
        <h1 id="login-title">{forgot ? <>A fresh <em>start.</em></> : <>Welcome <em>back.</em></>}</h1>
        <p className="text-muted-foreground">{forgot ? "Enter your account email to receive a reset link." : "Sign in to your Yarra workspace."}</p>
      </div>
      <form onSubmit={submit} className="yarra-login-form" aria-busy={busy}>
        <label htmlFor="login-email" className="block"><span className="admin-label">Email address</span>
          <div className="yarra-login-field"><Mail aria-hidden="true" /><input id="login-email" type="email" required autoComplete="username" placeholder="you@company.com" value={email} onChange={e => setEmail(e.target.value)} aria-describedby={error ? "login-error" : undefined} /></div>
        </label>
        {!forgot && <label htmlFor="login-password" className="block"><span className="admin-label">Password</span>
          <div className="yarra-login-field"><LockKeyhole aria-hidden="true" /><input id="login-password" type={show ? "text" : "password"} required autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} aria-describedby={error ? "login-error" : undefined} /><Button type="button" variant="ghost" size="icon" aria-label={show ? "Hide password" : "Show password"} title={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}>{show ? <EyeOff /> : <Eye />}</Button></div>
        </label>}
        {error && <p id="login-error" role="alert" className="yarra-login-feedback text-destructive">{error}</p>}
        {message && <p role="status" className="yarra-login-feedback text-primary">{message}</p>}
        <Button type="submit" disabled={busy} className="yarra-login-submit">{busy ? <><LoaderCircle className="animate-spin" />Please wait…</> : <>{forgot ? "Send reset link" : "Sign in"}<ArrowRight /></>}</Button>
        <Button variant="link" type="button" disabled={busy} className="yarra-login-recovery" onClick={() => { setForgot(!forgot); setError(""); setMessage(""); }}>{forgot ? <><ArrowLeft />Back to sign in</> : "Forgot password?"}</Button>
      </form>
      <div className="yarra-login-security"><ShieldCheck className="size-4" /><span>Authorised team access only</span></div>
    </section>
    <footer className="yarra-login-footer"><span>Yarra Executive Cars</span><span>Care in every detail.</span></footer>
  </main>;
}