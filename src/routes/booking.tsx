import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/site/Hero";
import { pageHead } from "@/components/site/ContentPage";
export const Route = createFileRoute("/booking")({ head: () => pageHead("Booking", "Plan your chauffeur journey with Yarra Executive Cars. Choose your pick-up, destination, date and passengers."), component: Booking });
function Booking() { return <main className="font-sans text-foreground"><Header /><div className="pt-12"><Hero /></div><Footer /></main>; }