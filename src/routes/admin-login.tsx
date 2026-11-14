import { createFileRoute } from "@tanstack/react-router";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { adminMeta } from "@/lib/admin-meta";
export const Route = createFileRoute("/admin-login")({ head: () => adminMeta("Admin sign in"), component: AdminLogin });