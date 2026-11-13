import { createFileRoute, Link } from "@tanstack/react-router";
import { photoCredits } from "@/components/site/data";
import { Header } from "@/components/site/Header";

export const Route = createFileRoute("/image-attributions")({
  head: () => ({ meta: [
    { title: "Photography licences | Yarra Executive Cars" },
    { name: "description", content: "Source acknowledgements and licences for vehicle photography used by Yarra Executive Cars." },
    { property: "og:title", content: "Photography licences | Yarra Executive Cars" },
    { property: "og:description", content: "Vehicle photograph sources, licences and modifications." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Attributions,
});

function Attributions() {
  const photos = [...photoCredits, { key: "supercar", source: "https://commons.wikimedia.org/wiki/File:2020_Ferrari_F8_Tributo_1.jpg", author: "Calreyn88", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0" }];
  return <main className="min-h-screen bg-background text-foreground"><Header /><div className="mx-auto max-w-3xl px-6 pb-20 pt-40"><h1 className="text-4xl font-medium">Photography licences</h1><p className="mt-5 text-base text-muted-foreground">Vehicle registration plates have been retouched. The opening supercar photograph also has its background removed. Adapted CC BY-SA photographs remain available under their original licence. Hotel scenes are AI-edited illustrations, not documentary photographs or evidence of hotel affiliation.</p><ul className="mt-10 divide-y divide-border">{photos.map(p => <li key={p.key} className="py-5"><a href={p.source} target="_blank" rel="noreferrer" className="text-primary underline">{p.author} — {p.key}</a><p className="mt-2"><a href={p.licenseUrl} target="_blank" rel="noreferrer" className="text-muted-foreground underline">{p.license}</a></p></li>)}</ul><Link to="/" className="mt-8 inline-block text-primary underline">Return to Yarra Executive Cars</Link></div></main>;
}