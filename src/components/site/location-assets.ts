import coast from "@/assets/locations/coast-1536.webp";
import coastSm from "@/assets/locations/coast-768.webp";
import country from "@/assets/locations/country-1536.webp";
import countrySm from "@/assets/locations/country-768.webp";
import leafy from "@/assets/locations/leafy-1536.webp";
import leafySm from "@/assets/locations/leafy-768.webp";
import business from "@/assets/locations/business-1536.webp";
import businessSm from "@/assets/locations/business-768.webp";
import city from "@/assets/locations/city-1536.webp";
import citySm from "@/assets/locations/city-768.webp";
import airport from "@/assets/locations/airport-1536.webp";
import airportSm from "@/assets/locations/airport-768.webp";
import waterfront from "@/assets/locations/waterfront-1536.webp";
import waterfrontSm from "@/assets/locations/waterfront-768.webp";
import suburban from "@/assets/locations/suburban-1536.webp";
import suburbanSm from "@/assets/locations/suburban-768.webp";

export type LocationImage = { src: string; srcSet?: string };
/** Built-in suburb photos referenced by location_pages.hero_key; an uploaded hero_url always wins. */
export const locationHeroes: Record<string, { label: string; large: string; small: string }> = {
  coast: { label: "Coastal road", large: coast, small: coastSm },
  country: { label: "Country road", large: country, small: countrySm },
  leafy: { label: "Leafy street", large: leafy, small: leafySm },
  business: { label: "Business park", large: business, small: businessSm },
  city: { label: "City riverside", large: city, small: citySm },
  airport: { label: "Airport arrival", large: airport, small: airportSm },
  waterfront: { label: "Waterfront", large: waterfront, small: waterfrontSm },
  suburban: { label: "Modern neighbourhood", large: suburban, small: suburbanSm },
};

export function locationImage(loc: { heroUrl: string | null; heroKey: string | null }): LocationImage {
  if (loc.heroUrl) return { src: loc.heroUrl };
  const h = locationHeroes[loc.heroKey ?? ""] ?? locationHeroes["city"]!;
  return { src: h.large, srcSet: `${h.small} 768w, ${h.large} 1536w` };
}
