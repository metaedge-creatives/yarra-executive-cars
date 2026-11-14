import { createFileRoute } from "@tanstack/react-router";
import { configs, Records } from "@/components/admin/Records";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/marketing_/integrations")({head:()=>adminMeta("Marketing Integrations"),component:()=>{const config=configs["sender"];return config ? <Records config={config}/> : null;}});
