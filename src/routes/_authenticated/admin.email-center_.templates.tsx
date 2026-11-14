import { createFileRoute } from "@tanstack/react-router";
import { configs, Records } from "@/components/admin/Records";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/email-center_/templates")({head:()=>adminMeta("Email-Center Templates"),component:()=>{const config=configs["templates"];return config ? <Records config={config}/> : null;}});
