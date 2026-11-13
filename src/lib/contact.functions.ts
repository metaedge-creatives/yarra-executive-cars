import { createServerFn } from "@tanstack/react-start";
import { contactSchema } from "./contact-schema";

// Intentionally public: accepts only a validated enquiry and never reads private submissions.
export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => contactSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin.from("contact_submissions").insert(data).select("id").single();
    if (error || !row) throw new Error("Your enquiry could not be saved. Please try again.");
    return { reference: row.id.slice(0, 8).toUpperCase() };
  });