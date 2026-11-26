import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { LocationsIndex } from "@/components/site/LocationExperience";
import { locationListOptions, SITE_URL } from "@/lib/locations";

const title = "Areas We Serve | Chauffeur Service by Suburb | Yarra Executive Cars";
const description = "Find a private chauffeur service in your suburb. Airport transfers, corporate cars and hourly hire from Torquay to Docklands with Yarra Executive Cars.";

export const Route = createFileRoute("/locations")({
  head: () => ({
    meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { property: "og:url", content: `${SITE_URL}/locations` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/locations` }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(locationListOptions()),
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(locationListOptions());
  return <LocationsIndex all={data} />;
}
