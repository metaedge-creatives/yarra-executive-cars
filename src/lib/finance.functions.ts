import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
export const MODULES = [["bookings","Bookings"],["chats","Live chat"],["messages","Form submissions"],["leads","Leads"],["pipeline","Pipeline"],["customers","Customers"],["invoices","Quotes & Invoices"],["receipts","Payments & Receipts"],["reports","Dashboard & Reports"],["email","Email center & marketing"],["fleet","Chauffeurs & Fleet"]] as const;
export const sendDocumentEmail = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => z.object({ to: z.string().email(), subject: z.string().min(1).max(300), html: z.string().max(100000), filename: z.string().max(120), pdfBase64: z.string().max(8000000) }).parse(d)).handler(async ({ data, context }) => {
  const checks = await Promise.all(["invoices","receipts"].map(m => context.supabase.rpc("has_module", { _user_id: context.userId, _module: m })));
  if (!checks.some(c => c.data)) return { ok: false, error: "No document access." };
  const key = process.env["RESEND_API_KEY"];
  const { data: settings } = await context.supabase.from("email_provider_settings").select("from_email,from_name,reply_to").eq("id",1).maybeSingle();
  if (!key || !settings?.from_email) return { ok: false, error: "Email delivery needs a verified sender and securely connected Resend account." };
  const response = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type":"application/json" }, body: JSON.stringify({ from: `${settings.from_name} <${settings.from_email}>`, to: [data.to], subject: data.subject, html: data.html, attachments: [{ filename:data.filename,content:data.pdfBase64 }] }) });
  if (!response.ok) return { ok:false,error:"Email provider rejected this message." };
  return { ok:true };
});