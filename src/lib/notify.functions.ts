import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
export const notifyPayment = createServerFn({ method:"POST" }).middleware([requireSupabaseAuth]).inputValidator(d => z.object({id:z.string().uuid()}).parse(d)).handler(async ({context,data}) => {
  const {data: allowed} = await context.supabase.rpc("has_module",{_user_id:context.userId,_module:"receipts"});
  if (!allowed) throw new Error("No payment access.");
  const n = await import("./notify.server"); await n.paymentEmails(data.id); return {ok:true};
});