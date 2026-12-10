import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { CalendarCheck, CheckCircle2, LogOut, ArrowRight, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { getCustomerPortal, getDriverPortal, setDriverAvailability } from "@/lib/trip.functions";
import { availabilityHeld, earningsSummary, TRIP_LABELS, type TripView } from "@/lib/trips";
import { money } from "@/lib/admin-data";
export function Portal({ kind }: { kind: "driver" | "customer" }) {
  const qc = useQueryClient();
  const [hydrated, setHydrated] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => setHydrated(true), []);
  const identity = useQuery({
    queryKey: ["portal", "identity"],
    enabled: hydrated,
    queryFn: async () => {
      const { data } = await supabase.auth.getUser();
      return data.user;
    },
  });
  const driver = useQuery({
    queryKey: ["portal", "driver", identity.data?.id],
    enabled: kind === "driver" && !!identity.data,
    queryFn: () => getDriverPortal(),
    refetchInterval: 30000,
  });
  const customer = useQuery({
    queryKey: ["portal", "customer", identity.data?.id],
    enabled: kind === "customer" && !!identity.data,
    queryFn: () => getCustomerPortal(),
    refetchInterval: 30000,
  });
  async function login(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    else {
      setPassword("");
      await qc.invalidateQueries({ queryKey: ["portal"] });
    }
    setBusy(false);
  }
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    setPassword("");
    await qc.invalidateQueries({ queryKey: ["portal", "identity"] });
  }
  async function available(status: "available" | "off duty") {
    setBusy(true);
    setError("");
    try {
      await setDriverAvailability({ data: { status } });
      await qc.invalidateQueries({ queryKey: ["portal", "driver"] });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Availability could not be saved.");
    } finally {
      setBusy(false);
    }
  }
  if (!hydrated || identity.isPending)
    return (
      <p role="status" className="p-8">
        Loading…
      </p>
    );
  if (!identity.data)
    return (
      <div className="mx-auto max-w-md py-10">
        <p className="font-medium text-primary">Yarra Executive Cars</p>
        <h1 className="mt-3 text-3xl font-semibold">
          {kind === "driver" ? "Driver sign in" : "Your account"}
        </h1>
        <form onSubmit={login} className="mt-8 space-y-5">
          <label className="block font-medium">
            Email
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="admin-input mt-2"
            />
          </label>
          <label className="block font-medium">
            Password
            <input
              required
              type={show ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="admin-input mt-2"
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
            Show password
          </label>
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          <Button disabled={busy} className="w-full" type="submit">
            <UserRound />
            {busy ? "Signing in…" : "Sign in"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={busy}
            onClick={() => {
              if (!email.includes("@")) {
                setError("Enter your email address first.");
                return;
              }
              setBusy(true);
              void supabase.auth
                .resetPasswordForEmail(email, {
                  redirectTo: `${window.location.origin}/reset-password`,
                })
                .then(({ error }) =>
                  setError(error ? error.message : "Check your email for a password reset link."),
                )
                .finally(() => setBusy(false));
            }}
          >
            Forgot password
          </Button>
        </form>
      </div>
    );
  const trips = kind === "driver" ? (driver.data?.trips ?? []) : (customer.data ?? []);
  const upcoming = trips.filter(
    (t) => !t.cancelled && !["completed", "no_show"].includes(t.status),
  );
  const history = trips.filter((t) => !upcoming.includes(t));
  const total = earningsSummary(trips);
  const loading = kind === "driver" ? driver.isPending : customer.isPending;
  const failure = kind === "driver" ? driver.error : customer.error;
  return (
    <div className="space-y-8">
      <header className="flex flex-wrap justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-primary">Yarra Executive Cars</p>
          <h1 className="mt-2 text-3xl font-semibold">
            {kind === "driver" ? driver.data?.chauffeur?.name || "Driver portal" : "Your journeys"}
          </h1>
        </div>
        <Button variant="outline" onClick={() => void signOut()}>
          <LogOut />
          Sign out
        </Button>
      </header>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {failure && (
        <p role="alert" className="text-destructive">
          {failure.message}
        </p>
      )}
      {loading ? (
        <p role="status">Loading trips…</p>
      ) : kind === "driver" && !driver.data ? (
        <p className="text-muted-foreground">
          This account is not linked to a chauffeur. Please contact the Yarra office.
        </p>
      ) : (
        <>
          {kind === "driver" && driver.data?.chauffeur && (
            <section className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold">Availability</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {availabilityHeld(driver.data.chauffeur.status)
                    ? "Unavailable. Contact the office to remove the hold."
                    : driver.data.chauffeur.status === "available"
                      ? "Available"
                      : "Off duty"}
                </p>
              </div>
              {!availabilityHeld(driver.data.chauffeur.status) && (
                <div className="flex flex-wrap gap-2">
                  {(["available", "off duty"] as const).map((s) => (
                    <Button
                      key={s}
                      disabled={busy}
                      variant={driver.data?.chauffeur?.status === s ? "default" : "outline"}
                      onClick={() => void available(s)}
                    >
                      {s === "available" ? "Available" : "Off duty"}
                    </Button>
                  ))}
                </div>
              )}
            </section>
          )}
          <section className="grid grid-cols-2 gap-6 border-y border-border py-6">
            <div>
              <CalendarCheck className="mb-2 size-5 text-primary" />
              <p className="text-3xl font-semibold">{upcoming.length}</p>
              <p className="mt-2 text-sm text-muted-foreground">Upcoming trips</p>
            </div>
            <div>
              <CheckCircle2 className="mb-2 size-5 text-primary" />
              <p className="text-3xl font-semibold">
                {trips.filter((t) => t.status === "completed" && !t.cancelled).length}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">Completed trips</p>
            </div>
          </section>
          {kind === "driver" && total !== null && (
            <section>
              <h2 className="text-xl font-semibold">Earnings summary</h2>
              <p className="mt-3 text-3xl font-semibold text-primary">{money(total)}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Office-entered amounts for completed trips. Not a payment confirmation.
              </p>
            </section>
          )}
          <TripList title="Upcoming trips" trips={[...upcoming].reverse()} />
          <TripList title="Trip history" trips={history} />
        </>
      )}
    </div>
  );
}
function TripList({ title, trips }: { title: string; trips: TripView[] }) {
  return (
    <section>
      <h2 className="mb-4 text-xl font-semibold">{title}</h2>
      {!trips.length ? (
        <p className="text-muted-foreground">No trips.</p>
      ) : (
        <ul className="space-y-4">
          {trips.map((t) => (
            <li key={t.bookingId} className="rounded-lg border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className="font-semibold text-primary">{t.reference}</p>
                <p className="text-sm">{t.cancelled ? "Cancelled" : TRIP_LABELS[t.status]}</p>
              </div>
              <p className="mt-3 break-words font-medium">
                {t.pickup} → {t.destination}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {t.date} {t.time} · {t.name}
                {t.vehicle ? ` · ${t.vehicle.model}` : ""}
              </p>
              {t.access === "driver" && t.earning !== undefined && (
                <p className="mt-3 font-medium">Driver earning {money(t.earning)}</p>
              )}
              <Button asChild variant="outline" className="mt-4">
                <Link to="/trip/$token" params={{ token: t.token }}>
                  Open trip
                  <ArrowRight />
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
