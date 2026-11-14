import { createFileRoute } from "@tanstack/react-router";
import { Notifications } from "@/components/admin/Notifications";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/notifications")({head:()=>adminMeta("Notifications"),component:()=> <div className="space-y-6"><h1 className="text-3xl font-semibold">Notification centre</h1><Notifications full/></div>});
