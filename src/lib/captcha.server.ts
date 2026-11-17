import { captchaRequired, type CaptchaForm } from "./captcha";

/** Verifies the visitor's captcha token for a form; throws a friendly error when the check fails. */
export async function verifyCaptcha(form: CaptchaForm, token?: string) {
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data: s } = await db.from("captcha_settings").select("*").eq("id", 1).maybeSingle();
  if (!captchaRequired(s, form) || !s) return;
  const { data: secret } = await db.from("gateway_secrets").select("secret_key").eq("provider", s.provider).maybeSingle();
  if (!secret?.secret_key) { console.error(`captcha ${s.provider} has no secret key; skipping check`); return; }
  if (!token) throw new Error("Please complete the security check.");
  const url = s.provider === "turnstile" ? "https://challenges.cloudflare.com/turnstile/v0/siteverify" : "https://www.google.com/recaptcha/api/siteverify";
  const body = new URLSearchParams({ secret: secret.secret_key, response: token });
  const r = await fetch(url, { method: "POST", body });
  const j = (await r.json().catch(() => ({}))) as { success?: boolean };
  if (!j.success) throw new Error("Security check failed. Please try again.");
}
