import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { Airport, Cta, Faq, Fleet, Journey, Marquee, Process, Services, Testimonials } from "@/components/site/Sections";
import { Footer } from "@/components/site/Footer";
import { DriveIntro } from "@/components/site/RiverMotion";
import introCar from "@/assets/mclaren-intro.webp";
import introAudio from "@/assets/intro-engine-new.mp3.asset.json";
import { BookingExperience } from "@/components/site/BookingExperience";

export const Route = createFileRoute("/")({
  head: () => ({
    links: [{ rel: "preload", as: "image", href: introCar }, { rel: "preload", as: "audio", href: introAudio.url }],
    meta: [
      { title: "Yarra Executive Cars | Luxury Private Chauffeurs" },
      { name: "description", content: "Yarra Executive Cars. career chauffeurs and immaculate cars for airport transfers, corporate travel, hotel transfers and events. Fixed fares, 24/7." },
      { property: "og:title", content: "Yarra Executive Cars | Luxury Private Chauffeurs" },
      { property: "og:description", content: "Arrive composed. fixed-fare luxury chauffeurs, available 24/7." },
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
      <BookingExperience compact />
      <Journey />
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
