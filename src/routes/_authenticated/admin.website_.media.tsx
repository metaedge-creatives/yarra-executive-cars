import { createFileRoute } from "@tanstack/react-router";
import { configs, Records } from "@/components/admin/Records";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/website_/media")({head:()=>adminMeta("Website Media"),component:()=>{const config=configs["media"];return config ? <Records config={config}/> : null;}});
