import { createFileRoute } from "@tanstack/react-router";
import { Integrations } from "@/components/admin/Integrations";
import { adminMeta } from "@/lib/admin-meta";
export const Route = createFileRoute("/_authenticated/admin/payments")({ head: () => adminMeta("Online payments"), component: Integrations });
