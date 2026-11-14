import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Save, Send, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Panel } from "@/components/admin/ui";
import { sendResendTest, checkResendConnection } from "@/lib/email-provider.functions";

const input = "w-full rounded-xl border border-primary/25 bg-card px-4 py-2.5 text-sm text-foreground outline-none transition-colors duration-500 focus:border-primary";

export function ResendSettings() {
  const qc = useQueryClient();
  const test = useServerFn(sendResendTest);
  const check = useServerFn(checkResendConnection);
  const { data: status, refetch: recheck, isFetching: checking } = useQuery({
    queryKey: ["admin", "resend_status"],
    retry: false,
    queryFn: async (): Promise<{ ok: boolean; error: string; from: string; domains: string[] }> => {
      try {
        const r = (await check()) as unknown as { ok?: unknown; error?: unknown; from?: unknown; domains?: unknown } | null;
        if (!r || typeof r !== "object" || typeof r.ok !== "boolean") throw new Error("bad");
        return { ok: r.ok, error: String(r.error ?? ""), from: String(r.from ?? ""), domains: Array.isArray(r.domains) ? r.domains.map(String) : [] };
      } catch {
        return { ok: false, error: "Couldn't check the Resend connection here. This check only works on the published site (not on the Crazy Domains copy).", from: "", domains: [] };
      }
    },
  });
  const { data } = useQuery({
    queryKey: ["admin", "email_provider"],
    queryFn: async () => (await supabase.from("email_provider_settings").select("*").eq("id", 1).maybeSingle()).data,
  });
  const [f, setF] = useState({ resend_api_key: "", from_email: "", from_name: "", recovery_email: "", reply_to: "" });
  const [showKey, setShowKey] = useState(false);
  const [msg, setMsg] = useState("");
  const [testTo, setTestTo] = useState("");
  useEffect(() => { if (data) setF({ resend_api_key: data.resend_api_key, from_email: data.from_email, from_name: data.from_name, recovery_email: data.recovery_email, reply_to: data.reply_to ?? "" }); }, [data]);

  const connected = !!status?.ok;
  const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  async function save() {
    if (f.from_email && !isEmail(f.from_email)) return setMsg("Sender email is not valid.");
    if (f.recovery_email && !isEmail(f.recovery_email)) return setMsg("Recovery email is not valid.");
    if (f.reply_to && !isEmail(f.reply_to)) return setMsg("Reply-to email is not valid.");
    const { error } = await supabase.from("email_provider_settings").upsert({ id: 1, ...Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim()])), updated_at: new Date().toISOString() } as never);
    setMsg(error ? error.message : "Saved"); recheck();
    qc.invalidateQueries({ queryKey: ["admin", "email_provider"] });
  }
  async function sendTest() {
    if (!isEmail(testTo)) return setMsg("Enter a valid email to send the test to.");
    setMsg("Sending…");
    const r = await test({ data: { to: testTo.trim() } });
    setMsg(r.ok ? "Test email sent - check the inbox." : r.error); qc.invalidateQueries({ queryKey: ["admin", "email_log"] });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel className="space-y-4 p-6">
        <div className="flex items-center justify-between">
          <p className="font-display text-lg text-card">Resend connection</p>
          <span className={`rounded-full px-3 py-1 text-xs ${connected ? "bg-primary/20 text-primary" : "bg-muted/10 text-muted-foreground/60"}`}>{connected ? "Connected" : "Not connected"}</span>
        </div>
        {status?.ok ? (
          <div className="rounded-xl border border-primary/30 bg-primary/10 p-4 text-sm text-card">
            <p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="size-4 text-primary" /> Resend connected successfully</p>
            <p className="mt-1 text-xs text-muted-foreground/70">Sending from: {status.from}{status.domains.length ? ` · Domains: ${status.domains.join(", ")}` : ""}</p>
            {status.from === "onboarding@resend.dev" && <p className="mt-1 text-xs text-muted-foreground/70">Add a sender email on your verified domain below so emails reach customers.</p>}
          </div>
        ) : status && !checking ? <p className="rounded-xl bg-destructive/10 p-3 text-xs text-destructive">{status.error}</p> : null}
        <label className="block"><span className="admin-label">Resend API key (leave empty to use the saved secure key)</span>
          <div className="relative">
            <input type={showKey ? "text" : "password"} value={f.resend_api_key} onChange={(e) => setF({ ...f, resend_api_key: e.target.value })} placeholder="re_..." className={`${input} pr-10`} />
            <button type="button" onClick={() => setShowKey((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60" aria-label="Show key">{showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
          </div>
        </label>
        <label className="block"><span className="admin-label">Sender email (verified domain in Resend)</span><input value={f.from_email} onChange={(e) => setF({ ...f, from_email: e.target.value })} placeholder="noreply@yarraexecutivecars.com" className={input} /></label>
        <label className="block"><span className="admin-label">Sender name</span><input value={f.from_name} onChange={(e) => setF({ ...f, from_name: e.target.value })} className={input} /></label>
        <label className="block"><span className="admin-label">Reply-to email (optional)</span><input value={f.reply_to} onChange={(e) => setF({ ...f, reply_to: e.target.value })} placeholder="Where customer replies should go, e.g. info@..." className={input} /></label>
        <label className="block"><span className="admin-label">Password recovery email</span><input value={f.recovery_email} onChange={(e) => setF({ ...f, recovery_email: e.target.value })} placeholder="Where reset codes are sent" className={input} />
          <span className="mt-1 block text-xs text-muted-foreground/50">"Forgot password" 6-digit codes go here. Empty = admin login email.</span></label>
        <button onClick={save} className="btn-gold"><Save className="size-4" /> Save settings</button>
      </Panel>
      <Panel className="space-y-4 p-6">
        <p className="font-display text-lg text-card">Test the connection</p>
        <p className="text-sm text-muted-foreground/60">Save your settings first, then send a test email.</p>
        <input value={testTo} onChange={(e) => setTestTo(e.target.value)} placeholder="you@example.com" className={input} />
        <button onClick={sendTest} className="btn-outline-light"><Send className="size-4" /> Send test email</button>
        {msg && <p className="flex items-center gap-1.5 text-sm text-muted-foreground/75"><CheckCircle2 className="size-4 text-primary" />{msg}</p>}
        <div className="rounded-xl bg-primary/[0.06] p-4 text-xs leading-relaxed text-muted-foreground/65">
          <p className="mb-1 font-semibold text-card">How to connect Resend</p>
          1. Sign up at resend.com → Domains → add and verify your domain.<br />
          2. API Keys → Create API key (Sending access) → paste it above.<br />
          3. Use an address on that verified domain as the sender email.<br />
          4. Save, send a test email, then switch on the emails you want in the Notifications tab.
        </div>
      </Panel>
    </div>
  );
}
