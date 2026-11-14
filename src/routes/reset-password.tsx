import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { adminMeta } from "@/lib/admin-meta";
export const Route = createFileRoute("/reset-password")({ head: () => adminMeta("Reset password"), component: ResetPassword });
function ResetPassword() {
  const [ready, setReady] = useState(false); const [password, setPassword] = useState(""); const [confirm, setConfirm] = useState(""); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { const hash = new URLSearchParams(window.location.hash.slice(1)); if (hash.get("type") === "recovery") { supabase.auth.getUser().then(({ data }) => setReady(!!data.user)); } }, []);
  async function submit(e: React.FormEvent) { e.preventDefault(); if (!ready) return; if (password.length < 8 || password !== confirm) return setMessage("Use at least 8 characters and matching passwords."); setBusy(true); const { error } = await supabase.auth.updateUser({ password }); setMessage(error ? error.message : "Password updated. You can now sign in."); setBusy(false); }
  return <main className="admin-portal grid min-h-screen place-items-center px-5"><form onSubmit={submit} className="w-full max-w-md space-y-5"><h1 className="text-3xl">Choose a new password</h1>{ready ? <><label className="block">New password<input type="password" required autoComplete="new-password" className="admin-input" value={password} onChange={e => setPassword(e.target.value)} /></label><label className="block">Confirm password<input type="password" required autoComplete="new-password" className="admin-input" value={confirm} onChange={e => setConfirm(e.target.value)} /></label><Button disabled={busy} type="submit">Save password</Button></> : <p className="text-muted-foreground">Open the password reset link from your email.</p>}{message && <p role="status">{message}</p>}<Link to="/auth" className="block text-primary">Back to sign in</Link></form></main>;
}