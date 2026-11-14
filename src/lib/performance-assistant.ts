import { z } from "zod";

export const performancePages = ["Dashboard", "Reports", "Bookings", "Customers", "Leads", "Pipeline", "Chauffeurs & Fleet", "Form submissions", "Live chat", "Quotes & Invoices", "Payments & Receipts", "Online payments", "Fare settings", "Email center", "Email marketing", "Website editor", "Website traffic", "Settings", "Team & access", "Profile"] as const;
export const performanceInput = z.object({
  page: z.enum(performancePages),
  description: z.string().trim().min(20, "Describe what feels slow in at least 20 characters.").max(4000),
  environment: z.enum(["Preview", "Live website", "Both", "Not sure"]),
  seconds: z.number().min(0).max(300).nullable(),
});
export type PerformanceInput = z.infer<typeof performanceInput>;

export const performanceAnalysis = z.object({
  summary: z.string().min(1).max(1500),
  bottlenecks: z.array(z.object({ title: z.string().min(1).max(200), confidence: z.enum(["Low", "Medium", "High"]), reason: z.string().min(1).max(1500), check: z.string().min(1).max(1500), fix: z.string().min(1).max(1500) })).min(1).max(5),
  nextSteps: z.array(z.string().min(1).max(1500)).min(1).max(5),
  missingEvidence: z.array(z.string().min(1).max(1000)).max(5),
});
export type PerformanceAnalysis = z.infer<typeof performanceAnalysis>;
export type PerformanceResult = { ok: true; analysis: PerformanceAnalysis } | { ok: false; error: string; reference: string | null };

export function assertPerformanceAdmin(result: { data: unknown; error: unknown }) {
  if (result.error || result.data !== true) throw new Error("Only portal administrators can run a performance analysis.");
}