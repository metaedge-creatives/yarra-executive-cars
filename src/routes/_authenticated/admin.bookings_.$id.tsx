import { createFileRoute } from "@tanstack/react-router";
import { BookingDetail } from "@/components/admin/BookingDetail";
import { bookingDetailOptions } from "@/lib/booking-detail-query";
import { adminMeta } from "@/lib/admin-meta";

export const Route = createFileRoute("/_authenticated/admin/bookings_/$id")({
  head: () => adminMeta("Booking details"),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(bookingDetailOptions(params.id)),
  pendingComponent: () => <p className="py-12 text-muted-foreground">Loading booking...</p>,
  errorComponent: () => <p role="alert" className="py-12 text-destructive">This booking could not be loaded. Please return to Bookings and try again.</p>,
  component: BookingPage,
});
function BookingPage() { const { id } = Route.useParams(); return <BookingDetail id={id} />; }