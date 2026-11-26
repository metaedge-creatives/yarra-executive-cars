import { createFileRoute } from "@tanstack/react-router";
import { LocationsManager } from "@/components/admin/LocationsManager";
import { adminMeta } from "@/lib/admin-meta";
export const Route = createFileRoute("/_authenticated/admin/website_/locations")({ head: () => adminMeta("Suburb pages"), component: LocationsManager });
