export function adminMeta(title: string) {
  const name = `${title} | Yarra Admin`;
  const description = `Private Yarra Executive Cars ${title.toLowerCase()} management.`;
  return { meta: [{ title: name }, { name: "description", content: description }, { property: "og:title", content: name }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] };
}