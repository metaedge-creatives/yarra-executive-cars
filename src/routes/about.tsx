import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/site/ContentPage";
import { AboutExperience } from "@/components/site/AboutExperience";
export const Route = createFileRoute("/about")({ head: () => pageHead("About us", "Discover the Yarra approach to private chauffeur travel across the country. Thoughtful service, executive cars and a personal welcome."), component: AboutExperience });