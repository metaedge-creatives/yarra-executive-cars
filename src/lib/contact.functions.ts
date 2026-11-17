import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { contactSchema, type ContactInput } from "./contact-schema";
import { captchaTokenSchema } from "./captcha";

export const quickEnquirySchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(255),
  message: z.string().trim().min(5, "Please write a short message.").max(1000),
});

async function save(data: ContactInput, source: string, form: "contact" | "footer") {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: row, error } = await supabaseAdmin.from("contact_submissions").insert({ ...data, source: form }).select("id").single();
  if (error || !row) throw new Error("Your enquiry could not be saved. Please try again.");
  try {
    const n = await import("./notify.server");
    const d = { name: data.name, email: data.email, phone: data.phone || "-", subject: data.enquiry_type || "-", source, message: data.message };
    await n.sendEvent("enquiry_reply", data.email, d, row.id); await n.sendEvent("form_admin", "admin", d, row.id);
  } catch (e) { console.error("enquiry emails failed", e); }
  return { reference: row.id.slice(0, 8).toUpperCase() };
}

// Intentionally public: accepts only a validated enquiry and never reads private submissions.
export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => ({ ...contactSchema.parse(input), captchaToken: captchaTokenSchema.parse((input as { captchaToken?: unknown })?.captchaToken) }))
  .handler(async ({ data: { captchaToken, ...data } }) => {
    await (await import("./captcha.server")).verifyCaptcha("contact", captchaToken);
    return save(data, "Contact form", "contact");
  });

export const submitQuickEnquiry = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => ({ ...quickEnquirySchema.parse(input), captchaToken: captchaTokenSchema.parse((input as { captchaToken?: unknown })?.captchaToken) }))
  .handler(async ({ data: { captchaToken, ...data } }) => {
    await (await import("./captcha.server")).verifyCaptcha("footer", captchaToken);
    return save({ ...data, phone: "", enquiry_type: "General enquiry" }, "Footer quick enquiry", "footer");
  });
