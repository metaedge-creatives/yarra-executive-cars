import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Public site address used for canonical links, og:url and structured data. */
export const SITE_URL = "https://yarraexecutivecars.com";
export const BUSINESS_NAME = "Yarra Executive Cars";

export type Highlight = { title: string; text: string };
export type Faq = { q: string; a: string };
export type LocationPage = {
  id: string; slug: string; suburb: string; region: string; postcode: string;
  seoTitle: string; metaDescription: string; headline: string; intro: string; content: string;
  highlights: Highlight[]; faqs: Faq[]; nearby: string[]; heroKey: string | null; heroUrl: string | null;
  latitude: number | null; longitude: number | null;
};

type Row = {
  id: string; slug: string; suburb: string; region: string; postcode: string; seo_title: string; meta_description: string;
  headline: string; intro: string; content: string; highlights: unknown; faqs: unknown; nearby: string[] | null;
  hero_key: string | null; hero_url: string | null; latitude: number | null; longitude: number | null;
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
export const parseHighlights = (v: unknown): Highlight[] => Array.isArray(v) ? v.filter(isObj).map((h) => ({ title: String(h["title"] ?? ""), text: String(h["text"] ?? "") })).filter((h) => h.title || h.text) : [];
export const parseFaqs = (v: unknown): Faq[] => Array.isArray(v) ? v.filter(isObj).map((f) => ({ q: String(f["q"] ?? ""), a: String(f["a"] ?? "") })).filter((f) => f.q && f.a) : [];

export const mapLocation = (r: Row): LocationPage => ({
  id: r.id, slug: r.slug, suburb: r.suburb, region: r.region, postcode: r.postcode,
  seoTitle: r.seo_title || `${r.suburb} Chauffeur Service | ${BUSINESS_NAME}`,
  metaDescription: r.meta_description || `Private chauffeur service in ${r.suburb}. Request your journey with ${BUSINESS_NAME}.`,
  headline: r.headline, intro: r.intro, content: r.content,
  highlights: parseHighlights(r.highlights), faqs: parseFaqs(r.faqs), nearby: r.nearby ?? [],
  heroKey: r.hero_key, heroUrl: r.hero_url, latitude: r.latitude, longitude: r.longitude,
});

const COLS = "id,slug,suburb,region,postcode,seo_title,meta_description,headline,intro,content,highlights,faqs,nearby,hero_key,hero_url,latitude,longitude";

export const locationListOptions = () => queryOptions({
  queryKey: ["public", "location_pages"],
  queryFn: async (): Promise<LocationPage[]> => {
    const { data, error } = await supabase.from("location_pages").select(COLS).eq("published", true).order("sort_order").order("suburb");
    if (error) throw error;
    return (data ?? []).map((r) => mapLocation(r as Row));
  },
});

export const locationUrl = (slug: string) => `${SITE_URL}/locations/${slug}`;

/** Service schema for one suburb page: one real business, with the suburb as the area served (no invented local office). */
export function locationSchema(loc: Pick<LocationPage, "slug" | "suburb" | "region" | "postcode" | "metaDescription" | "latitude" | "longitude">) {
  const url = locationUrl(loc.slug);
  const city: Record<string, unknown> = { "@type": "City", name: loc.suburb };
  if (loc.postcode) city["postalCode"] = loc.postcode;
  if (loc.latitude != null && loc.longitude != null) city["geo"] = { "@type": "GeoCoordinates", latitude: loc.latitude, longitude: loc.longitude };
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: `Chauffeur service in ${loc.suburb}`,
    serviceType: "Chauffeur service",
    description: loc.metaDescription,
    url,
    provider: { "@type": "LocalBusiness", "@id": `${SITE_URL}/#business`, name: BUSINESS_NAME, url: SITE_URL, email: "info@yarraexecutivecars.com" },
    areaServed: city,
  };
}

export function breadcrumbSchema(loc: Pick<LocationPage, "slug" | "suburb">) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Areas we serve", item: `${SITE_URL}/locations` },
      { "@type": "ListItem", position: 3, name: `${loc.suburb} chauffeur service`, item: locationUrl(loc.slug) },
    ],
  };
}
