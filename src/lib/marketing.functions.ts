import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type Ctx = { supabase: { rpc: (fn: "has_module", a: { _user_id: string; _module: string }) => PromiseLike<{ data: boolean | null }> }; userId: string };
async function guard(context: Ctx) {
  const { data } = await context.supabase.rpc("has_module", { _user_id: context.userId, _module: "email" });
  if (!data) throw new Error("You don't have access to email marketing.");
}
const fail = (e: unknown) => ({ ok: false as const, error: (e as Error).message });

export const sendCampaignTest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), to: z.string().trim().email(), base: z.string().url() }).parse(d))
  .handler(async ({ data, context }) => {
    try { await guard(context as unknown as Ctx); const m = await import("./marketing.server"); await m.sendTest(data.id, data.to, data.base); return { ok: true as const }; }
    catch (e) { return fail(e); }
  });

export const startCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), base: z.string().url() }).parse(d))
  .handler(async ({ data, context }) => {
    try { await guard(context as unknown as Ctx); const m = await import("./marketing.server"); const n = await m.queueCampaign(data.id, data.base); return { ok: true as const, total: n }; }
    catch (e) { return fail(e); }
  });

export const sendCampaignBatch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    try { await guard(context as unknown as Ctx); const m = await import("./marketing.server"); const r = await m.sendBatch(data.id); return { ok: true as const, ...r }; }
    catch (e) { return fail(e); }
  });
