import { createFileRoute } from "@tanstack/react-router";
import { configs, Records } from "@/components/admin/Records";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/fares")({head:()=>adminMeta("Fares"),component:()=>{const config=configs["fares"];return config ? <Records config={config}/> : null;}});
