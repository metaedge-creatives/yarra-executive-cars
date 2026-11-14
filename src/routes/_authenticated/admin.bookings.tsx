import { createFileRoute } from "@tanstack/react-router";
import { Bookings } from "@/components/admin/Bookings";
import { adminMeta } from "@/lib/admin-meta";
export const Route=createFileRoute("/_authenticated/admin/bookings")({head:()=>adminMeta("Bookings"),component:Bookings});