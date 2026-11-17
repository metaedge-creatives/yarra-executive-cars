import { createFileRoute } from "@tanstack/react-router";
import { FleetCardsManager } from "@/components/admin/FleetCardsManager";
import { adminMeta } from "@/lib/admin-meta";
export const Route = createFileRoute("/_authenticated/admin/fleet-cards")({ head: () => adminMeta("Fleet page cars"), component: FleetCardsManager });
