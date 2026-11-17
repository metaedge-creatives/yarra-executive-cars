import { createFileRoute } from "@tanstack/react-router";
import { BookingExperience } from "@/components/site/BookingExperience";
import { pageHead } from "@/components/site/ContentPage";
export const Route = createFileRoute("/booking")({ validateSearch: (s: Record<string, unknown>): { journey?: "Hourly" } => (s["journey"] === "Hourly" ? { journey: "Hourly" } : {}), head: () => pageHead("Booking", "Plan your chauffeur journey with Yarra Executive Cars. Choose your pick-up, destination, date and passengers."), component: Booking });
function Booking() { const { journey } = Route.useSearch(); return <BookingExperience key={journey ?? "all"} initialJourney={journey} />; }