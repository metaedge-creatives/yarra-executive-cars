import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { portalAccess } from "@/lib/admin-access";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin")({head:()=>adminMeta("Portal"),beforeLoad:({location})=>portalAccess(location.pathname),component:AdminLayout});