import { createFileRoute } from "@tanstack/react-router";
import { configs, Records } from "@/components/admin/Records";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/notifications")({head:()=>adminMeta("Notifications"),component:()=>{const config=configs["notifications"];return config ? <Records config={config}/> : null;}});
