import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/site/ContentPage";
import { ServicesExperience } from "@/components/site/ServicesExperience";
export const Route = createFileRoute("/services")({ head: () => pageHead("Chauffeur Services", "Explore executive cars, airport transfers, corporate travel, private chauffeur hire and hotel transfers with Yarra Executive Cars."), component: ServicesPage });
function ServicesPage() {
  return <ServicesExperience/>;
}