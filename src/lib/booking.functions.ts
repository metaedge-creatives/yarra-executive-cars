import { createServerFn } from "@tanstack/react-start";
import { bookingSchema } from "./booking-schema";
export const submitBooking = createServerFn({ method: "POST" }).inputValidator((input: unknown) => bookingSchema.parse(input)).handler(async ({ data }) => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: row, error } = await supabaseAdmin.from("booking_requests").insert({ name: data.name, email: data.email, phone: data.phone, details: data }).select("id").single();
  if (error || !row) throw new Error("Your request could not be saved. Please try again.");
  return { reference: row.id.slice(0, 8).toUpperCase() };
});