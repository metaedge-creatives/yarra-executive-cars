import { createFileRoute } from "@tanstack/react-router";
import { configs, Records } from "@/components/admin/Records";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/email-center")({head:()=>adminMeta("Email-Center"),component:()=>{const config=configs["emails"];return config ? <Records config={config}/> : null;}});
