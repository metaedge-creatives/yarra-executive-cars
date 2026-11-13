import { createFileRoute, Link } from "@tanstack/react-router";
import { ContentPage, pageHead } from "@/components/site/ContentPage";
import { img } from "@/components/site/data";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/about")({ head: () => pageHead("About us", "Meet Yarra Executive Cars, Melbourne's premium chauffeur service for business travel, airport transfers and private journeys."), component: About });
function About() {
  return <ContentPage title="About us" intro="A considered approach to every journey."><img src={img.corporate} alt="Executive chauffeur beside a luxury car" className="mb-10 aspect-[2/1] w-full rounded-lg object-cover" /><div className="max-w-2xl"><h2 className="text-3xl font-medium">Your time. Your space. Your chauffeur.</h2><p className="mt-5 text-lg leading-relaxed text-muted-foreground">Yarra Executive Cars brings together executive vehicles and private chauffeur services for airport transfers, corporate travel, hotel arrivals and occasions across Melbourne and Victoria.</p><Button asChild className="mt-8"><Link to="/services">Explore our services</Link></Button></div></ContentPage>;
}