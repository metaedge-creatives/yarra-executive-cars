import { createFileRoute } from "@tanstack/react-router";
import { FleetExperience } from "@/components/site/FleetExperience";
import { publicFleetOptions } from "@/components/site/fleet-cards";

export const Route = createFileRoute("/fleet")({
  head: () => ({ meta: [
    { title: "The Fleet | Yarra Executive Cars" },
    { name: "description", content: "Explore Yarra Executive Cars' chauffeur-driven collection, from executive sedans to luxury SUVs, people movers and prestige saloons." },
    { property: "og:title", content: "The Fleet | Yarra Executive Cars" },
    { property: "og:description", content: "Discover your next chauffeur-driven car. Compare vehicles, passenger space and luggage capacity." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicFleetOptions()),
  component: FleetExperience,
});
