import { createFileRoute } from "@tanstack/react-router";
import { configs, Records } from "@/components/admin/Records";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/receipts")({head:()=>adminMeta("Receipts"),component:()=>{const config=configs["receipts"];return config ? <Records config={config}/> : null;}});
