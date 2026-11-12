import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { About, Airport, Cta, Faq, Fleet, Process, Services, Testimonials, TrustStrip } from "@/components/site/Sections";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Elite Private Chauffeurs | Luxury Chauffeur Service" },
      { name: "description", content: "Premium private chauffeurs for airport transfers, corporate travel, weddings and events. Fixed fares, immaculate late-model cars, 24/7." },
      { property: "og:title", content: "Elite Private Chauffeurs | Luxury Chauffeur Service" },
      { property: "og:description", content: "Arrive in timeless elegance — fixed-fare luxury chauffeurs, available 24/7." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="font-sans text-foreground antialiased">
      <Header />
      <Hero />
      <TrustStrip />
      <About />
      <Services />
      <Fleet />
      <Airport />
      <Process />
      <Testimonials />
      <Faq />
      <Cta />
      <Footer />
    </main>
  );
}
