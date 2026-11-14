import { useState } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowRight, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { portalAccess } from "@/lib/admin-access";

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
  return <main className="admin-portal grid min-h-screen place-items-center bg-background px-5 py-12">
    <div className="w-full max-w-md">
      <Link to="/" className="mb-12 flex items-center gap-3 text-primary"><img src="/favicon.svg" alt="" className="size-12" /><span className="font-semibold">YARRA<br /><span className="text-sm font-normal">EXECUTIVE CARS</span></span></Link>
      <p className="mb-3 flex items-center gap-2 text-sm text-muted-foreground"><ShieldCheck className="size-4" /> Private portal</p>
      <h1 className="mb-8 text-3xl font-semibold">{forgot ? "Reset your password" : "Welcome back"}</h1>
      <form onSubmit={submit} className="space-y-5">
        <label className="block"><span className="admin-label">Email</span><input type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} className="admin-input" /></label>
        {!forgot && <label className="block"><span className="admin-label">Password</span><div className="relative"><input type={show ? "text" : "password"} required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="admin-input pr-12" /><Button type="button" variant="ghost" size="icon" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute right-1 top-1">{show ? <EyeOff /> : <Eye />}</Button></div></label>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {message && <p role="status" className="text-sm text-primary">{message}</p>}
        <Button type="submit" disabled={busy} className="w-full">{busy ? "Please wait…" : forgot ? "Send reset link" : "Sign in"}<ArrowRight className="size-4" /></Button>
        <Button variant="ghost" type="button" onClick={() => { setForgot(!forgot); setError(""); setMessage(""); }}>{forgot ? "Back to sign in" : "Forgot password?"}</Button>
      </form>
    </div>
  </main>;
}