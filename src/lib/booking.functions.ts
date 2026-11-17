import { createServerFn } from "@tanstack/react-start";
import { bookingSchema } from "./booking-schema";
import { needsBespokeQuote } from "./vehicle-preferences";
import { z } from "zod";
import { captchaFormSchema, captchaTokenSchema } from "./captcha";
export const submitBooking = createServerFn({ method: "POST" }).inputValidator((input: unknown) => { const x = input as { captchaToken?: unknown; captchaForm?: unknown }; return { input: bookingSchema.parse(input), captchaToken: captchaTokenSchema.parse(x?.captchaToken), captchaForm: captchaFormSchema.extract(["booking", "book_now"]).catch("booking").parse(x?.captchaForm), formSource: z.enum(["booking", "home", "prestige", "book_now"]).catch("booking").parse((x as { formSource?: unknown })?.formSource) }; }).handler(async ({ data: { input, captchaToken, captchaForm, formSource } }) => {
  await (await import("./captcha.server")).verifyCaptcha(captchaForm, captchaToken);
  const data = { ...input, formSource, requestType: needsBespokeQuote(input.vehicle, input.vehicleModel) ? "Prestige enquiry" as const : "Booking" as const };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: row, error } = await supabaseAdmin.from("booking_requests").insert({ name: data.name, email: data.email, phone: data.phone, details: data }).select("id").single();
  if (error || !row) throw new Error("Your request could not be saved. Please try again.");
  const { data: num } = await supabaseAdmin.from("bookings").select("booking_number").eq("request_id", row.id).maybeSingle();
  try {
    const n = await import("./notify.server");
    const { data: b } = await supabaseAdmin.from("bookings").select("*").eq("request_id", row.id).maybeSingle();
    if (b) { const d = n.bookingData(b as never); await n.sendEvent("booking_received", b.email, d, b.id); await n.sendEvent("booking_admin", "admin", d, b.id); }
  } catch (e) { console.error("booking emails failed", e); }
  return { reference: num?.booking_number ?? row.id.slice(0, 8).toUpperCase() };
});