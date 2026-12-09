import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const Token = z.object({ token: z.string().uuid() });

/** Which optional payment methods the owner has switched on for the public forms. */
export const getPaymentOptions = createServerFn({ method: "GET" }).handler(async () => ({ payid: await (await import("./payid.server")).payidEnabled() }));

/** PayID details for the holder of a payment link. */
export const getPayidPayment = createServerFn({ method: "GET" })
  .inputValidator((d) => Token.parse(d))
  .handler(async ({ data }) => (await import("./payid.server")).publicPayment(data.token));

export const startPayidReceipt = createServerFn({ method: "POST" })
  .inputValidator((d) => Token.extend({ mime: z.string().max(60), size: z.number().int().positive().max(6 * 1024 * 1024) }).parse(d))
  .handler(async ({ data }) => (await import("./payid.server")).startReceipt(data.token, data.mime, data.size));

export const finishPayidReceipt = createServerFn({ method: "POST" })
  .inputValidator((d) => Token.extend({ path: z.string().max(120), fileName: z.string().trim().max(200), note: z.string().trim().max(500) }).parse(d))
  .handler(async ({ data }) => (await import("./payid.server")).finishReceipt(data.token, data.path, data.fileName || "Receipt", data.note));

async function staffOnly(context: { supabase: { rpc: (f: "has_module", a: { _user_id: string; _module: string }) => PromiseLike<{ data: unknown }> }; userId: string }) {
  const { data } = await context.supabase.rpc("has_module", { _user_id: context.userId, _module: "receipts" });
  if (!data) throw new Error("Your account cannot manage PayID payments.");
}

/** Short-lived link to a receipt, for staff only. */
export const payidReceiptUrl = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => { await staffOnly(context as never); return (await import("./payid.server")).receiptUrl(data.id); });

/** Verify, approve, reject, refund or add a note to a PayID payment. */
export const payidAction = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), action: z.enum(["verify", "approve", "reject", "refund", "note"]), note: z.string().trim().max(1000).default(""), amount: z.number().positive().max(100000).optional() }).parse(d))
  .handler(async ({ data, context }) => { await staffOnly(context as never); return (await import("./payid.server")).runAction(context.userId, data); });
