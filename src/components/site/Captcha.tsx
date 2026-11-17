import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { captchaRequired, type CaptchaForm } from "@/lib/captcha";

type W = Window & { turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void; remove: (id: string) => void }; grecaptcha?: { ready: (f: () => void) => void; render: (el: HTMLElement, o: Record<string, unknown>) => number; reset: (id?: number) => void } };
const scripts: Record<string, Promise<void>> = {};
function load(src: string) {
  return (scripts[src] ??= new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.async = true; s.onload = () => res(); s.onerror = rej; document.head.appendChild(s); }));
}
export function useCaptchaSettings() {
  return useQuery({ queryKey: ["public", "captcha_settings"], staleTime: 60_000, queryFn: async () => (await supabase.from("captcha_settings").select("*").eq("id", 1).maybeSingle()).data });
}
/** Renders the configured captcha for a form and reports its token; returns enabled=false when the form is not protected. */
export function useCaptcha(form: CaptchaForm) {
  const s = useCaptchaSettings().data;
  const enabled = captchaRequired(s, form) && !!(s?.provider === "turnstile" ? s.turnstile_site_key : s?.recaptcha_site_key);
  const [token, setToken] = useState<string>("");
  const [nonce, setNonce] = useState(0);
  const widget = enabled && s ? <CaptchaBox key={`${s.provider}-${nonce}`} provider={s.provider} siteKey={s.provider === "turnstile" ? s.turnstile_site_key : s.recaptcha_site_key} onToken={setToken} /> : null;
  return { enabled, token, widget, ready: !enabled || !!token, reset: () => { setToken(""); setNonce((n) => n + 1); } };
}
function CaptchaBox({ provider, siteKey, onToken }: { provider: string; siteKey: string; onToken: (t: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cancelled = false; const w = window as W; let tid: string | undefined;
    const opts = { sitekey: siteKey, callback: (t: string) => onToken(t), "expired-callback": () => onToken(""), "error-callback": () => onToken("") };
    (async () => {
      if (provider === "turnstile") {
        await load("https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit");
        if (!cancelled && ref.current && w.turnstile) tid = w.turnstile.render(ref.current, opts);
      } else {
        await load("https://www.google.com/recaptcha/api.js?render=explicit");
        w.grecaptcha?.ready(() => { if (!cancelled && ref.current && !ref.current.hasChildNodes()) w.grecaptcha!.render(ref.current, opts); });
      }
    })().catch(() => onToken(""));
    return () => { cancelled = true; if (tid && w.turnstile) w.turnstile.remove(tid); };
  }, [provider, siteKey, onToken]);
  return <div ref={ref} className="min-h-[65px] max-w-full overflow-hidden" aria-label="Security check" />;
}
