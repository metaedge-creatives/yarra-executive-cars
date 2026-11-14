import { createFileRoute } from "@tanstack/react-router";
import { PerformanceAssistant } from "@/components/admin/PerformanceAssistant";
import { adminMeta } from "@/lib/admin-meta";

export const Route = createFileRoute("/_authenticated/admin/performance")({
  head: () => adminMeta("Performance assistant"),
  component: PerformanceAssistant,
});