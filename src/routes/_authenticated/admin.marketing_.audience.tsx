import { createFileRoute } from "@tanstack/react-router";
import { configs, Records } from "@/components/admin/Records";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/marketing_/audience")({head:()=>adminMeta("Marketing Audience"),component:()=>{const config=configs["audience"];return config ? <Records config={config}/> : null;}});
