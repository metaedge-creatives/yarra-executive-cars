import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { LocationDetail } from "@/components/site/LocationExperience";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { breadcrumbSchema, locationListOptions, locationSchema, locationUrl } from "@/lib/locations";

export const Route = createFileRoute("/locations_/$slug")({
  loader: async ({ context, params }) => {
    const all = await context.queryClient.ensureQueryData(locationListOptions());
    const loc = all.find((l) => l.slug === params.slug);
    if (!loc) throw notFound();
    return loc;
  },
  head: ({ loaderData: loc, params }) => {
    if (!loc) return { meta: [{ title: "Area not found | Yarra Executive Cars" }, { name: "robots", content: "noindex" }] };
    const url = locationUrl(params.slug);
    return {
      meta: [
        { title: loc.seoTitle }, { name: "description", content: loc.metaDescription },
        { property: "og:title", content: loc.seoTitle }, { property: "og:description", content: loc.metaDescription },
        { property: "og:type", content: "website" }, { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        ...(loc.heroUrl?.startsWith("https://") ? [{ property: "og:image", content: loc.heroUrl }, { name: "twitter:image", content: loc.heroUrl }] : []),
        { name: "geo.placename", content: loc.suburb }, { name: "geo.region", content: "AU-VIC" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        { type: "application/ld+json", children: JSON.stringify(locationSchema(loc)) },
        { type: "application/ld+json", children: JSON.stringify(breadcrumbSchema(loc)) },
      ],
    };
  },
  component: Page,
  notFoundComponent: NotFound,
});

function Page() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(locationListOptions());
  const loc = data.find((l) => l.slug === slug);
  if (!loc) return <NotFound />;
  return <LocationDetail loc={loc} all={data} />;
}

function NotFound() {
  return <main className="font-sans text-foreground"><Header /><section className="mx-auto max-w-3xl px-5 pb-24 pt-44 text-center"><h1 className="text-4xl font-medium">This area page is not available.</h1><p className="mt-5 text-lg text-muted-foreground">See all the suburbs we serve or send us your journey details.</p><Link to="/locations" className="mt-8 inline-block text-primary">Areas we serve</Link></section><Footer /></main>;
}
