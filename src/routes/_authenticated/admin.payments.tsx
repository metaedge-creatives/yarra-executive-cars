import { createFileRoute } from "@tanstack/react-router";
import { configs, Records } from "@/components/admin/Records";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/payments")({head:()=>adminMeta("Payments"),component:()=>{const config=configs["gateways"];return config ? <Records config={config}/> : null;}});
