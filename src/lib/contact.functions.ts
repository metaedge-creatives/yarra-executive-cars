import { createServerFn } from "@tanstack/react-start";
import { contactSchema } from "./contact-schema";

// Intentionally public: accepts only a validated enquiry and never reads private submissions.
export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => contactSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin.from("contact_submissions").insert(data).select("id").single();
    if (error || !row) throw new Error("Your enquiry could not be saved. Please try again.");
    try {
      const n = await import("./notify.server");
      const m = data as { name: string; email: string; phone?: string | null; enquiry_type?: string | null; message: string };
      const d = { name: m.name, email: m.email, phone: m.phone || "-", subject: m.enquiry_type || "-", source: "Contact form", message: m.message };
      await n.sendEvent("enquiry_reply", m.email, d, row.id); await n.sendEvent("form_admin", "admin", d, row.id);
    } catch (e) { console.error("enquiry emails failed", e); }
    return { reference: row.id.slice(0, 8).toUpperCase() };
  });