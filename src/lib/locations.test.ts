import { describe, expect, it } from "vitest";
import { locationSchema, locationUrl, mapLocation } from "./locations";

const base = { slug: "torquay", suburb: "Torquay", region: "Surf Coast", postcode: "3228", metaDescription: "Private chauffeur service in Torquay.", latitude: -38.33, longitude: 144.32 };

describe("suburb page structured data", () => {
  it("is a chauffeur service by the one business, serving the suburb as a city", () => {
    const s = locationSchema(base);
    expect(s["@type"]).toBe("Service");
    expect(s.provider.name).toBe("Yarra Executive Cars");
    expect("address" in s).toBe(false);
    expect(s.areaServed["@type"]).toBe("City");
    expect(s.areaServed["name"]).toBe("Torquay");
  });
  it("points the business URL at the page's own canonical address", () => {
    expect(locationSchema(base).url).toBe("https://yarraexecutivecars.com/locations/torquay");
    expect(locationUrl("port-melbourne")).toBe("https://yarraexecutivecars.com/locations/port-melbourne");
  });
  it("gives every page its own title and description when the editor leaves them blank", () => {
    const row = { id: "1", slug: "docklands", suburb: "Docklands", region: "", postcode: "", seo_title: "", meta_description: "", headline: "", intro: "", content: "", highlights: [], faqs: [], nearby: null, hero_key: null, hero_url: null, latitude: null, longitude: null };
    const loc = mapLocation(row);
    expect(loc.seoTitle).toContain("Docklands");
    expect(loc.metaDescription).toContain("Docklands");
  });
});
