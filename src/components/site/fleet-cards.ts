import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { collection } from "./collection";
import bmw5 from "@/assets/fleet-bmw5-grounded-yarra.webp";
import gls from "@/assets/fleet-gls-grounded-yarra.webp";
import x7 from "@/assets/fleet-x7-grounded-yarra.webp";
import sprinter from "@/assets/fleet-sprinter-grounded-yarra.webp";
import sclass from "@/assets/fleet-sclass-grounded-yarra.webp";
import eclass from "@/assets/fleet-eclass-grounded-yarra.webp";
import bmw from "@/assets/fleet-bmw-grounded-yarra.webp";
import ghost from "@/assets/fleet-ghost-grounded-yarra.webp";
import bentley from "@/assets/fleet-bentley-grounded-yarra.webp";
import range from "@/assets/fleet-range-rover-grounded-yarra.webp";
import vclass from "@/assets/fleet-vclass-grounded-yarra.webp";
import ferrari from "@/assets/fleet-ferrari-grounded-yarra.webp";

/** Built-in photos referenced by fleet_cards.asset_key; an uploaded image_url always wins. */
export const fleetAssets: Record<string, string> = { bmw5, gls, x7, sprinter, sclass, eclass, bmw, ghost, bentley, range, vclass, ferrari };
export type FleetCard = { id: string; brand: string; model: string; type: string; note: string; image: string; passengers: number | null; luggage: number | null };
export const cardImage = (c: { image_url: string | null; asset_key: string | null }) => c.image_url || (c.asset_key ? fleetAssets[c.asset_key] : "") || "";
const fallback: FleetCard[] = collection.map((c) => ({ id: c.model, brand: c.brand, model: c.model, type: c.type, note: c.note, image: c.image, passengers: null, luggage: null }));

export const publicFleetOptions = () => queryOptions({
  queryKey: ["public", "fleet_cards"],
  queryFn: async (): Promise<FleetCard[]> => {
    const { data, error } = await supabase.from("fleet_cards").select("*").eq("visible", true).order("sort_order").order("created_at");
    if (error || !data) return fallback;
    return data.map((c) => ({ id: c.id, brand: c.brand, model: c.model, type: c.type, note: c.note, image: cardImage(c), passengers: c.passengers, luggage: c.luggage }));
  },
});
