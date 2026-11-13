import { createFileRoute } from "@tanstack/react-router";
import { BookingExperience } from "@/components/site/BookingExperience";
import { pageHead } from "@/components/site/ContentPage";
export const Route = createFileRoute("/booking")({ head: () => pageHead("Booking", "Plan your chauffeur journey with Yarra Executive Cars. Choose your pick-up, destination, date and passengers."), component: Booking });
function Booking() { return <BookingExperience />; }