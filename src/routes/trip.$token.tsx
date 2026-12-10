import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { getTrip } from "@/lib/trip.functions";
import { TripSheet } from "@/components/trips/TripSheet";
import { adminMeta } from "@/lib/admin-meta";
const options = (token: string) =>
  queryOptions({
    queryKey: ["trip", token],
    queryFn: () => getTrip({ data: { token } }),
    refetchInterval: 20000,
  });
export const Route = createFileRoute("/trip/$token")({
  head: () => adminMeta("Private journey"),
  loader: ({ params, context }) => context.queryClient.ensureQueryData(options(params.token)),
  component: Trip,
  errorComponent: () => (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-semibold">Trip unavailable</h1>
      <p className="mt-4 text-muted-foreground">
        This private link is invalid, has changed, or could not be loaded.
      </p>
      <Link to="/" className="mt-6 inline-block text-primary">
        Yarra Executive Cars
      </Link>
    </main>
  ),
});
function Trip() {
  const { token } = Route.useParams();
  const { data } = useSuspenseQuery(options(token));
  const qc = useQueryClient();
  return (
    <main className="min-h-screen bg-background px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Link to="/" className="mb-8 inline-flex items-center gap-3 font-semibold text-primary">
          <img src="/favicon.svg" alt="" className="size-9" />
          Yarra Executive Cars
        </Link>
        <TripSheet
          trip={data}
          onSaved={() => void qc.invalidateQueries({ queryKey: ["trip", token] })}
        />
      </div>
    </main>
  );
}
