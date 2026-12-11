import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { adminMeta } from "@/lib/admin-meta";
import { passwordResetSchema } from "@/lib/password-reset";

export const Route = createFileRoute("/reset-password")({ head: () => adminMeta("Reset password"), component: ResetPassword });

function ResetPassword() {
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let done = false;
    const markReady = () => { if (!done) { done = true; setReady(true); setChecking(false); } };
    // Recovery links arrive either as #type=recovery&access_token=... (implicit)
    // or as ?code=... (PKCE). The supabase client exchanges both automatically
    // and fires PASSWORD_RECOVERY; handle all three signals.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") markReady();
    });
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const code = new URLSearchParams(window.location.search).get("code");
    if (hash.get("type") === "recovery" || code) {
      supabase.auth.getUser().then(({ data }) => { if (data.user) markReady(); });
    }
    // Fallback: if a recovery session is already active (e.g. page reloaded), allow the form.
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) markReady();
      else setTimeout(() => { if (!done) setChecking(false); }, 4000);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    const parsed = passwordResetSchema.safeParse({ password, confirm });
    if (!parsed.success) return setMessage(parsed.error.issues[0]?.message ?? "Check your new password.");
    setBusy(true);
    setMessage("");
    try {
      const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
      setMessage(error ? error.message : "Password updated. You can now sign in.");
    } catch {
      setMessage("Password could not be updated. Please try again.");
    } finally { setBusy(false); }
  }

  return <main className="admin-portal grid min-h-screen place-items-center px-5"><form onSubmit={submit} className="w-full max-w-md space-y-5"><h1 className="text-3xl">Choose a new password</h1>{ready ? <><label className="block">New password<input type="password" required autoComplete="new-password" className="admin-input" value={password} onChange={e => setPassword(e.target.value)} /></label><label className="block">Confirm password<input type="password" required autoComplete="new-password" className="admin-input" value={confirm} onChange={e => setConfirm(e.target.value)} /></label><Button disabled={busy} type="submit">Save password</Button></> : <p className="text-muted-foreground">{checking ? "Checking your reset link…" : "This reset link is invalid or has expired. Request a new one from the sign in page."}</p>}{message && <p role="status">{message}</p>}<Link to="/auth" className="block text-primary">Back to sign in</Link></form></main>;
}
