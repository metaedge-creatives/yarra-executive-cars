import { createFileRoute, Link } from "@tanstack/react-router";
import { ContentPage, pageHead } from "@/components/site/ContentPage";
import { services } from "@/components/site/data";
import { ArrowUpRight } from "lucide-react";
export const Route = createFileRoute("/services")({ head: () => pageHead("Chauffeur Services", "Explore executive cars, airport transfers, corporate travel, private chauffeur hire and hotel transfers with Yarra Executive Cars."), component: ServicesPage });
function ServicesPage() {
  return <ContentPage title="Services" intro="One standard of care, for every kind of journey."><div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">{services.map(s => <Link key={s.title} to="/booking" className="group block overflow-hidden rounded-lg border border-border"><img src={s.image} alt={s.title} className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" /><div className="p-5"><h2 className="flex items-start justify-between gap-3 text-2xl font-medium">{s.title}<ArrowUpRight className="shrink-0 text-primary" /></h2><p className="mt-3 text-base leading-relaxed text-muted-foreground">{s.text}</p></div></Link>)}</div></ContentPage>;
}