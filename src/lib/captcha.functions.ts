import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function owner(context: { supabase: { rpc: (f: string, a: Record<string, unknown>) => PromiseLike<{ data: unknown }> }; userId: string }) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!data) throw new Error("Only the owner can change captcha settings.");
}
export const getCaptchaSecrets = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await owner(context as never);
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data } = await db.from("gateway_secrets").select("provider,secret_key").in("provider", ["turnstile", "recaptcha"]);
  const has = (p: string) => !!data?.find((r) => r.provider === p && r.secret_key);
  return { turnstile: has("turnstile"), recaptcha: has("recaptcha") };
});
export const saveCaptchaSecret = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ provider: z.enum(["turnstile", "recaptcha"]), secret: z.string().trim().max(500) }).parse(d))
  .handler(async ({ context, data }) => {
    await owner(context as never);
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { error } = data.secret
      ? await db.from("gateway_secrets").upsert({ provider: data.provider, secret_key: data.secret, updated_at: new Date().toISOString() })
      : await db.from("gateway_secrets").delete().eq("provider", data.provider);
    if (error) throw new Error("Secret key could not be saved.");
    return { ok: true };
  });
