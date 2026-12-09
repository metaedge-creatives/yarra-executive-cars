import { createFileRoute } from "@tanstack/react-router";
import { PayidPayments } from "@/components/admin/PayidPayments";
import { adminMeta } from "@/lib/admin-meta";
export const Route = createFileRoute("/_authenticated/admin/payid")({ head: () => adminMeta("PayID payments"), component: PayidPayments });
