import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { sendViaResend, logSend, checkResend } from "./email-provider.server";
import { newBlock, DEFAULT_STYLE, renderBlocks } from "./email-design";

export const sendResendTest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ to: z.string().trim().email() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) return { ok: false as const, error: "Forbidden" };
    try {
      await sendViaResend({ to: data.to, subject: "Yarra test email", html: renderBlocks({ v: 2, preheader: "Yarra email connection test", style: DEFAULT_STYLE, blocks: [newBlock("header"), { id: "test", type: "text", html: "<p>Your Yarra Executive Cars email connection is working.</p>" }] }) });
      await logSend("test", data.to, "Yarra test email");
      return { ok: true as const };
    } catch (e) { await logSend("test", data.to, "Yarra test email", (e as Error).message); return { ok: false as const, error: (e as Error).message }; }
  });

export const checkResendConnection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) return { ok: false as const, error: "Forbidden" };
    return checkResend();
  });
