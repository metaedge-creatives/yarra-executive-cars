import { z } from "zod";
export const CAPTCHA_FORMS = [
  ["contact", "Contact page form"],
  ["footer", "Footer quick enquiry"],
  ["booking", "Booking page"],
  ["book_now", "Book now popup (Pricing and fare planner)"],
  ["chat", "Live chat start"],
] as const;
export type CaptchaForm = (typeof CAPTCHA_FORMS)[number][0];
export type CaptchaProvider = "none" | "turnstile" | "recaptcha";
export const captchaFormSchema = z.enum(["contact", "footer", "booking", "book_now", "chat"]);
export const captchaTokenSchema = z.string().max(4096).optional();
/** True when the form must pass a captcha under the saved settings. */
export function captchaRequired(s: { provider: string; forms: unknown } | null | undefined, form: CaptchaForm) {
  if (!s || s.provider === "none") return false;
  const forms = (s.forms ?? {}) as Record<string, boolean>;
  return forms[form] !== false;
}
