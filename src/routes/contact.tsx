import { createFileRoute } from "@tanstack/react-router";
import { ContactExperience } from "@/components/site/ContactExperience";
import { pageHead } from "@/components/site/ContentPage";
export const Route = createFileRoute("/contact")({ head: () => pageHead("Contact Us", "Contact Yarra Executive Cars for Melbourne chauffeur journeys, corporate travel and private enquiries. Send a personal note to our team."), component: ContactExperience });