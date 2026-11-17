import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { PageTitle, Panel } from "./ui";
import { CAPTCHA_FORMS, type CaptchaProvider } from "@/lib/captcha";
import { getCaptchaSecrets, saveCaptchaSecret } from "@/lib/captcha.functions";

const PROVIDERS: [CaptchaProvider, string, string][] = [
  ["none", "Off", "No captcha on any form."],
  ["turnstile", "Cloudflare Turnstile", "Keys from Cloudflare dashboard > Turnstile."],
  ["recaptcha", "Google reCAPTCHA v2", "Keys from google.com/recaptcha/admin (\"I'm not a robot\" checkbox)."],
];

export function CaptchaSettings() {
  const qc = useQueryClient();
  const getSecrets = useServerFn(getCaptchaSecrets), saveSecret = useServerFn(saveCaptchaSecret);
  const q = useQuery({ queryKey: ["admin", "captcha_settings"], queryFn: async () => { const { data, error } = await supabase.from("captcha_settings").select("*").eq("id", 1).single(); if (error) throw error; return data; } });
  const secrets = useQuery({ queryKey: ["admin", "captcha_secrets"], queryFn: () => getSecrets() });
  const [provider, setProvider] = useState<CaptchaProvider>("none");
  const [keys, setKeys] = useState({ turnstile: "", recaptcha: "" });
  const [secret, setSecret] = useState({ turnstile: "", recaptcha: "" });
  const [forms, setForms] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (q.data) { setProvider(q.data.provider as CaptchaProvider); setKeys({ turnstile: q.data.turnstile_site_key, recaptcha: q.data.recaptcha_site_key }); setForms((q.data.forms ?? {}) as Record<string, boolean>); } }, [q.data]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (provider !== "none") {
      if (!keys[provider].trim()) return void toast.error("Enter the site key for the selected captcha");
      if (!secret[provider].trim() && !secrets.data?.[provider]) return void toast.error("Enter the secret key for the selected captcha");
    }
    setBusy(true);
    try {
      for (const p of ["turnstile", "recaptcha"] as const) if (secret[p].trim()) await saveSecret({ data: { provider: p, secret: secret[p].trim() } });
      const { error } = await supabase.from("captcha_settings").update({ provider, turnstile_site_key: keys.turnstile.trim(), recaptcha_site_key: keys.recaptcha.trim(), forms: Object.fromEntries(CAPTCHA_FORMS.map(([k]) => [k, forms[k] !== false])), updated_at: new Date().toISOString() }).eq("id", 1);
      if (error) throw error;
      setSecret({ turnstile: "", recaptcha: "" });
      await Promise.all([qc.invalidateQueries({ queryKey: ["admin", "captcha_settings"] }), qc.invalidateQueries({ queryKey: ["admin", "captcha_secrets"] }), qc.invalidateQueries({ queryKey: ["public", "captcha_settings"] })]);
      toast.success("Captcha settings saved");
    } catch (err) { toast.error(err instanceof Error ? err.message : "Could not save"); } finally { setBusy(false); }
  }

  if (q.isPending) return <p>Loading...</p>;
  if (q.isError) return <p role="alert">Captcha settings could not be loaded.</p>;
  return <form onSubmit={save}>
    <PageTitle eyebrow="Security" title="Captcha & spam protection" action={<Button type="submit" disabled={busy}><Save className="size-4" />{busy ? "Saving..." : "Save"}</Button>} />
    <div className="grid gap-6 xl:grid-cols-2">
      <Panel className="space-y-4 p-6"><h2 className="text-xl font-semibold">Captcha service</h2>
        {PROVIDERS.map(([v, label, hint]) => <label key={v} className={`flex cursor-pointer gap-3 rounded-xl border p-4 ${provider === v ? "border-primary bg-primary/5" : "border-border"}`}><input type="radio" name="provider" checked={provider === v} onChange={() => setProvider(v)} /><span><span className="block font-medium">{label}</span><span className="text-sm text-muted-foreground">{hint}</span></span></label>)}
        {(["turnstile", "recaptcha"] as const).map((p) => <div key={p} className={`space-y-3 border-t border-border pt-4 ${provider === p ? "" : "opacity-60"}`}><p className="font-medium">{p === "turnstile" ? "Cloudflare Turnstile keys" : "Google reCAPTCHA keys"}</p>
          <label className="block"><span className="admin-label">Site key (public)</span><input className="admin-input" value={keys[p]} onChange={(e) => setKeys({ ...keys, [p]: e.target.value })} /></label>
          <label className="block"><span className="admin-label">Secret key {secrets.data?.[p] ? "(saved, leave empty to keep)" : ""}</span><input type="password" autoComplete="off" className="admin-input" placeholder={secrets.data?.[p] ? "••••••••" : ""} value={secret[p]} onChange={(e) => setSecret({ ...secret, [p]: e.target.value })} /></label></div>)}
      </Panel>
      <Panel className="space-y-3 p-6"><h2 className="text-xl font-semibold">Use captcha on</h2><p className="text-sm text-muted-foreground">Choose which forms show the security check when a captcha service is on.</p>
        {CAPTCHA_FORMS.map(([k, label]) => <label key={k} className="flex items-center justify-between gap-4 rounded-xl border border-border p-4"><span className="flex items-center gap-3"><ShieldCheck className="size-4 text-primary" />{label}</span><input type="checkbox" className="size-5" aria-label={label} checked={forms[k] !== false} onChange={(e) => setForms({ ...forms, [k]: e.target.checked })} /></label>)}
      </Panel>
    </div>
  </form>;
}
