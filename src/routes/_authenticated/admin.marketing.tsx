import { createFileRoute } from "@tanstack/react-router";
import { configs, Records } from "@/components/admin/Records";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/marketing")({head:()=>adminMeta("Marketing"),component:()=>{const config=configs["marketing"];return config ? <Records config={config}/> : null;}});
