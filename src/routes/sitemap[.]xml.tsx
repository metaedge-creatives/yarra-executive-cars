import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { servicePages } from "@/components/site/service-pages";
import { SITE_URL } from "@/lib/locations";

const STATIC = ["/", "/about", "/services", "/fleet", "/booking", "/pricing", "/hourly-hire", "/prestige-chauffeur", "/experience", "/faq", "/blogs", "/contact", "/locations"];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const [locs, posts] = await Promise.all([
          supabase.from("location_pages").select("slug,updated_at").eq("published", true).order("sort_order"),
          supabase.from("blog_posts").select("slug").eq("published", true),
        ]);
        if (locs.error) console.error("sitemap: location pages unavailable", locs.error.message);
        if (posts.error) console.error("sitemap: blog posts unavailable", posts.error.message);
        const partial = Boolean(locs.error || posts.error);
        const entries: { loc: string; lastmod?: string }[] = [
          ...STATIC.map((p) => ({ loc: `${SITE_URL}${p}` })),
          ...servicePages.map((s) => ({ loc: `${SITE_URL}${s.to}` })),
          ...(locs.data ?? []).map((l) => ({ loc: `${SITE_URL}/locations/${l.slug}`, lastmod: l.updated_at.slice(0, 10) })),
          ...(posts.data ?? []).map((b) => ({ loc: `${SITE_URL}/blogs/${b.slug}` })),
        ];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.map((e) => `  <url><loc>${e.loc}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>`;
        return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": partial ? "public, max-age=60" : "public, max-age=3600" } });
      },
    },
  },
});
