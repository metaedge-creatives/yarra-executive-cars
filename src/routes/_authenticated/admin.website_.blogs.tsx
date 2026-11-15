import { createFileRoute } from "@tanstack/react-router";
import { BlogManager } from "@/components/admin/BlogManager";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/website_/blogs")({head:()=>adminMeta("Blogs"),component:BlogManager});
