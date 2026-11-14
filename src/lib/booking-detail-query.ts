import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const bookingDetailOptions = (id: string) => queryOptions({
  queryKey: ["admin", "booking-detail", id],
  queryFn: async () => {
    const { data, error } = await supabase.from("bookings").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error("This booking could not be loaded. Please try again.");
    return data;
  },
});