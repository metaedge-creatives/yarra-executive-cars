import { createFileRoute } from "@tanstack/react-router";
import { FareSettings } from "@/components/admin/FareSettings";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/fares")({head:()=>adminMeta("Fares and estimator"),component:FareSettings});
