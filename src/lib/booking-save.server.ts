import type { z } from "zod";
import type { bookingSchema } from "./booking-schema";
import { needsBespokeQuote } from "./vehicle-preferences";
import { paymentInstructions, paymentMethodLine } from "./payment-instructions";

export async function saveBookingRequest(input: z.output<typeof bookingSchema>, formSource: string, chatSessionId?: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const details = { ...input, formSource, ...(chatSessionId ? { chatSessionId } : {}), requestType: needsBespokeQuote(input.vehicle, input.vehicleModel) ? "Prestige enquiry" : "Booking" };
  // A retry in the same chat reads its original request rather than creating a duplicate.
  const existing = chatSessionId ? await supabaseAdmin.from("booking_requests").select("id").contains("details", { chatSessionId }).maybeSingle() : null;
  const result = existing?.data ? { data: existing.data, error: null } : await supabaseAdmin.from("booking_requests").insert({ name: input.name, email: input.email, phone: input.phone, details }).select("id").single();
  if (result.error || !result.data) throw new Error("Your request could not be saved. Please try again.");
  const { data: booking } = await supabaseAdmin.from("bookings").select("*").eq("request_id", result.data.id).maybeSingle();
  const reference = booking?.booking_number ?? result.data.id.slice(0, 8).toUpperCase();
  const { data: payee } = await supabaseAdmin.from("company_settings").select("payid,payid_name,bank_account_name,bank_bsb,bank_account_number").eq("id", 1).maybeSingle();
  const payment = paymentInstructions(input.payment, payee, reference);
  if (!existing?.data && booking) {
    try { const n = await import("./notify.server"); const data = { ...n.bookingData(booking as never), payment_details: payment ? `${paymentMethodLine(input.payment, input.payment, payee)}. Reference ${reference}` : input.payment }; await n.sendEvent("booking_received", booking.email, data, booking.id); await n.sendEvent("booking_admin", "admin", data, booking.id); }
    catch (error) { console.error("booking emails failed", error); }
  }
  return { reference, payment };
}
