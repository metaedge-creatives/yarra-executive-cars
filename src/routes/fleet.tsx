import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { FleetShowcase } from "@/components/site/FleetShowcase";

export const Route = createFileRoute("/fleet")({
  head: () => ({ meta: [
    { title: "The Fleet | Yarra Executive Cars" },
    { name: "description", content: "Explore Yarra Executive Cars' chauffeur-driven collection, from executive sedans to luxury SUVs, people movers and prestige saloons." },
    { property: "og:title", content: "The Fleet | Yarra Executive Cars" },
    { property: "og:description", content: "Discover your next chauffeur-driven car. Compare vehicles, passenger space and luggage capacity." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: FleetPage,
});

function FleetPage() {
  return <main id="top" className="font-sans text-foreground antialiased"><Header /><FleetShowcase page /><Footer /></main>;
}