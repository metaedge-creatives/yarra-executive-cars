import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";

export function ContentPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return <main className="font-sans text-foreground antialiased"><Header />
    <section className="border-b border-border bg-secondary px-5 pb-16 pt-56 md:px-9">
      <div className="mx-auto max-w-6xl"><p className="text-base font-medium text-primary">Yarra Executive Cars</p><h1 className="mt-5 text-[2.4rem] sm:text-5xl font-medium leading-tight md:text-7xl">{title}</h1><p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{intro}</p></div>
    </section>
    <section className="mx-auto max-w-6xl px-5 py-16 md:px-9 md:py-24">{children}</section><Footer />
  </main>;
}

export function pageHead(title: string, description: string) {
  const name = `${title} | Yarra Executive Cars`;
  return { meta: [{ title: name }, { name: "description", content: description }, { property: "og:title", content: name }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] };
}