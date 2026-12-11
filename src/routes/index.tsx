import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { Airport, Cta, Faq, Fleet, Journey, Marquee, Process, Services, Testimonials } from "@/components/site/Sections";
import { Footer } from "@/components/site/Footer";
import { DriveIntro } from "@/components/site/RiverMotion";
import introCar from "@/assets/mclaren-intro.webp";
import introAudio from "@/assets/intro-engine-new.mp3.asset.json";
import { HomeBooking } from "@/components/site/HomeBooking";

export const Route = createFileRoute("/")({
  head: () => ({
    links: [{ rel: "preload", as: "image", href: introCar }, { rel: "preload", as: "audio", href: introAudio.url }],
    meta: [
      { title: "Yarra Executive Cars | Luxury Private Chauffeurs" },
      { name: "description", content: "Yarra Executive Cars. Professional chauffeurs and immaculate cars for airport transfers, corporate travel, hotel transfers and events. Personally arranged journeys." },
      { property: "og:title", content: "Yarra Executive Cars | Luxury Private Chauffeurs" },
      { property: "og:description", content: "Arrive composed with personally arranged chauffeur journeys." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="font-sans text-foreground antialiased">
      <DriveIntro />
      <Header />
      <Hero />
      <Marquee />
      <Journey />
      <Services />
      <Fleet />
      <Airport />
      <HomeBooking />
      <Process />
      <Testimonials />
      <Faq />
      <Cta />
      <Footer />
    </main>
  );
}
