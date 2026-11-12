import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { Airport, Cta, Faq, Fleet, Journey, Marquee, Process, Services, Testimonials } from "@/components/site/Sections";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Yarra Executive Cars | Luxury Private Chauffeurs" },
      { name: "description", content: "Yarra Executive Cars — career chauffeurs and immaculate cars for airport transfers, corporate travel, hotel transfers and events. Fixed fares, 24/7." },
      { property: "og:title", content: "Yarra Executive Cars | Luxury Private Chauffeurs" },
      { property: "og:description", content: "Arrive composed — fixed-fare luxury chauffeurs, available 24/7." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Intro() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100] grid animate-curtain place-items-center bg-background">
      <div className="text-center">
        <p className="flex overflow-hidden text-[clamp(48px,9vw,120px)] font-semibold leading-none tracking-[0.04em]">
          {"YARRA".split("").map((c, i) => (
            <span key={i} className="animate-word" style={{ animationDelay: `${i * 80}ms` }}>{c}</span>
          ))}
        </p>
        <div className="mx-auto mt-6 h-px w-40 overflow-hidden bg-border">
          <span className="block h-full origin-left animate-fill bg-primary" style={{ animationDuration: "1.3s" }} />
        </div>
        <p className="mono mt-4 text-[11.5px] text-muted-foreground">Executive Cars</p>
      </div>
    </div>
  );
}

function Index() {
  return (
    <main className="font-sans text-foreground antialiased">
      <Intro />
      <Header />
      <Hero />
      <Marquee />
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
