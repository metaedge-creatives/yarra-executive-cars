import { createFileRoute } from "@tanstack/react-router";
import { configs, Records } from "@/components/admin/Records";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/settings")({head:()=>adminMeta("Settings"),component:()=>{const config=configs["settings"];return config ? <Records config={config}/> : null;}});
