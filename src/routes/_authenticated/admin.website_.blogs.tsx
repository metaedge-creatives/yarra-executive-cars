import { createFileRoute } from "@tanstack/react-router";
import { configs, Records } from "@/components/admin/Records";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/website_/blogs")({head:()=>adminMeta("Website Blogs"),component:()=>{const config=configs["blogs"];return config ? <Records config={config}/> : null;}});
