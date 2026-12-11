import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const sendTemplateTest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ to: z.string().trim().email(), subject: z.string().max(500), body: z.string().max(500000) }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: allowed } = await context.supabase.rpc("has_module", { _user_id: context.userId, _module: "email" });
    if (!allowed) return { ok: false as const, error: "You don't have access to email templates." };
    const { deliverTemplateTest } = await import("./template-test.server");
    return deliverTemplateTest(data.to, data.subject, data.body);
  });