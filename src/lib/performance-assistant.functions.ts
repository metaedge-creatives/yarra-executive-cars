import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertPerformanceAdmin, performanceInput, type PerformanceResult } from "./performance-assistant";

export const analyzeSlowPage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => performanceInput.parse(input))
  .handler(async ({ data, context }): Promise<PerformanceResult> => {
    assertPerformanceAdmin(await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }));
    const { runPerformanceAnalysis } = await import("./performance-assistant.server");
    return runPerformanceAnalysis(data);
  });