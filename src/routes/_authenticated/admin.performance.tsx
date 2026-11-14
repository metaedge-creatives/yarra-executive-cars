import { createFileRoute, redirect } from "@tanstack/react-router";
import { adminMeta } from "@/lib/admin-meta";

export const Route = createFileRoute("/_authenticated/admin/performance")({
  head: () => adminMeta("Portal redirect"),
  beforeLoad: () => { throw redirect({ to: "/admin", replace: true }); },
});