import { createFileRoute } from "@tanstack/react-router";
import { configs, Records } from "@/components/admin/Records";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/website")({head:()=>adminMeta("Website"),component:()=>{const config=configs["website"];return config ? <Records config={config}/> : null;}});
