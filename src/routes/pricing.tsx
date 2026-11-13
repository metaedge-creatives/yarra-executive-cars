import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/site/ContentPage";
import { PricingExperience } from "@/components/site/PricingExperience";
export const Route = createFileRoute("/pricing")({ head: () => pageHead("Pricing", "Request a tailored chauffeur quote for airport transfers, executive travel and hourly hire with Yarra Executive Cars."), component: Pricing });
function Pricing() { return <PricingExperience/>; }