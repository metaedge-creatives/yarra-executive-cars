import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  MapPin,
  Navigation,
  Radio,
  Phone,
  Check,
  AlertTriangle,
  UserRound,
  CarFront,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  canProgress,
  locationEligible,
  PROGRESS,
  TRIP_LABELS,
  tripTime,
  type TripView,
} from "@/lib/trips";
import {
  setTripProgress,
  setOfficeProgress,
  setTripLocation,
  registerTripAccount,
} from "@/lib/trip.functions";
import { money } from "@/lib/admin-data";
export function TripMap({ location }: { location: TripView["location"] }) {
  if (!location) return null;
  const { lat, lng, at, accuracy } = location;
  const bbox = [lng - 0.009, lat - 0.006, lng + 0.009, lat + 0.006].join(",");
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">Chauffeur location</h2>
      <iframe
        title="Shared chauffeur location"
        src={`https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat}%2C${lng}`}
        className="h-64 w-full rounded-lg border border-border"
        loading="lazy"
        referrerPolicy="no-referrer"
      />
      <p className="text-sm text-muted-foreground">
        {at ? `Updated ${tripTime(at)}` : ""}
        {accuracy !== null ? ` · Accuracy ${Math.round(accuracy)} m` : ""}
      </p>
    </section>
  );
}
export function ProgressControls({
  trip,
  office = false,
  onSaved,
}: {
  trip: TripView;
  office?: boolean;
  onSaved: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [noShow, setNoShow] = useState(false);
  const [note, setNote] = useState("");
  const [waiting, setWaiting] = useState("");
  async function save(status: (typeof PROGRESS)[number] | "no_show") {
    setBusy(true);
    setError("");
    try {
      const result = await (office ? setOfficeProgress : setTripProgress)({
        data: {
          token: trip.token,
          status,
          note,
          waiting: status === "no_show" && waiting !== "" ? Number(waiting) : null,
        },
      });
      setNoShow(false);
      setNote("");
      if (result?.message) setError(result.message);
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Trip progress could not be saved.");
    } finally {
      setBusy(false);
    }
  }
  const options = PROGRESS.filter((s) =>
    canProgress(trip.status, s, trip.cancelled, !!trip.chauffeur),
  );
  if (trip.cancelled || ["completed", "no_show"].includes(trip.status))
    return (
      <p className="border-l-2 border-primary pl-4 text-muted-foreground">
        {trip.cancelled ? "This booking has been cancelled." : "This trip is closed."}
      </p>
    );
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Trip progress</h2>
      {office && !noShow && (
        <label className="block text-sm font-medium">
          Status note (optional)
          <textarea
            aria-label="Status note"
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="admin-input mt-2"
            rows={2}
          />
        </label>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((s) => (
          <Button
            key={s}
            disabled={busy}
            onClick={() => void save(s)}
            className="min-h-12 justify-start"
          >
            <Check />
            {TRIP_LABELS[s]}
          </Button>
        ))}
      </div>
      {canProgress(trip.status, "no_show", trip.cancelled, !!trip.chauffeur) && !noShow && (
        <Button variant="outline" disabled={busy} onClick={() => setNoShow(true)}>
          <AlertTriangle />
          Customer no-show
        </Button>
      )}
      {noShow && (
        <form
          className="space-y-3 border-t border-border pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            void save("no_show");
          }}
        >
          <label className="block text-sm font-medium">
            Explanation
            <textarea
              aria-label="No-show explanation"
              required
              minLength={3}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="admin-input mt-2"
              rows={3}
            />
          </label>
          <label className="block text-sm font-medium">
            Minutes waited (optional)
            <input
              aria-label="Minutes waited"
              type="number"
              min={0}
              max={600}
              step={1}
              value={waiting}
              onChange={(e) => setWaiting(e.target.value)}
              className="admin-input mt-2"
            />
          </label>
          <div className="flex gap-3">
            <Button disabled={busy} type="submit">
              Save no-show
            </Button>
            <Button
              disabled={busy}
              type="button"
              variant="outline"
              onClick={() => setNoShow(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
      {error && (
        <p role="status" className="break-words text-muted-foreground">
          {error}
        </p>
      )}
    </section>
  );
}
function LocationControl({ trip }: { trip: TripView }) {
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState("");
  const last = useRef(0);
  const inFlight = useRef(false);
  const qc = useQueryClient();
  const eligible = locationEligible(trip.status, trip.cancelled) && !!trip.chauffeur;
  useEffect(() => {
    if (!sharing || !eligible) return;
    if (!navigator.geolocation) {
      setError("This browser cannot share its location.");
      setSharing(false);
      return;
    }
    const id = navigator.geolocation.watchPosition(
      (position) => {
        if (inFlight.current || Date.now() - last.current < 15000) return;
        inFlight.current = true;
        last.current = Date.now();
        void setTripLocation({
          data: {
            token: trip.token,
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
          },
        })
          .then(() => qc.invalidateQueries({ queryKey: ["trip", trip.token] }))
          .catch(() => {
            setError("Location could not be shared. Check your connection.");
            setSharing(false);
          })
          .finally(() => {
            inFlight.current = false;
          });
      },
      () => {
        setError("Location permission is needed. Allow location in your browser and try again.");
        setSharing(false);
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 15000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [sharing, eligible, trip.token, qc]);
  async function stop() {
    setSharing(false);
    setError("");
    try {
      await setTripLocation({ data: { token: trip.token, lat: null, lng: null, accuracy: null } });
      await qc.invalidateQueries({ queryKey: ["trip", trip.token] });
    } catch {
      setError("The stored location could not be cleared.");
    }
  }
  if (!eligible) return null;
  return (
    <div className="space-y-3">
      <Button
        variant="outline"
        onClick={() => {
          if (sharing || trip.location) void stop();
          else {
            last.current = 0;
            setError("");
            setSharing(true);
          }
        }}
      >
        <Radio />
        {sharing
          ? "Stop sharing location"
          : trip.location
            ? "Clear shared location"
            : "Share location"}
      </Button>
      {sharing && (
        <p className="text-sm text-primary" role="status">
          Sharing while this page stays open.
        </p>
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
function Registration({ trip }: { trip: TripView }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState(trip.email ?? "");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const result = await registerTripAccount({ data: { token: trip.token, email, password } });
      setMessage(result.message);
      setPassword("");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Account could not be created.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="space-y-4 border-t border-border pt-6">
      <div className="flex flex-wrap gap-3">
        <Button asChild variant="outline">
          <Link to={trip.access === "driver" ? "/driver" : "/account"}>
            <UserRound />
            Sign in
          </Link>
        </Button>
        {!trip.hasAccount && (
          <Button variant="outline" onClick={() => setOpen((v) => !v)}>
            Create account
          </Button>
        )}
      </div>
      {open && (
        <form onSubmit={submit} className="max-w-md space-y-4">
          <label className="block text-sm font-medium">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              readOnly={trip.access === "customer"}
              className="admin-input mt-2"
              autoComplete="email"
            />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input
              type={show ? "text" : "password"}
              required
              minLength={10}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="admin-input mt-2"
              autoComplete="new-password"
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
            Show password
          </label>
          <Button type="submit" disabled={busy}>
            {busy ? "Creating account…" : "Create account"}
          </Button>
        </form>
      )}
      {message && (
        <p role="status" className="break-words text-sm">
          {message}
        </p>
      )}
    </section>
  );
}
export function TripSheet({
  trip,
  office = false,
  onSaved,
}: {
  trip: TripView;
  office?: boolean;
  onSaved: () => void;
}) {
  const driver = trip.access === "driver";
  const destination = trip.status === "on_board" ? trip.destination : trip.pickup;
  return (
    <div className="space-y-8">
      <header className="flex flex-wrap justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="font-medium text-primary">{trip.reference}</p>
          <h1 className="mt-2 text-3xl font-semibold">
            {office ? "Trip panel" : driver ? "Driver trip sheet" : "Your journey"}
          </h1>
        </div>
        <span className="self-start rounded-md bg-primary/10 px-4 py-2 font-medium text-primary">
          {trip.cancelled ? "Booking cancelled" : TRIP_LABELS[trip.status]}
        </span>
      </header>
      <section className="grid gap-6 sm:grid-cols-2">
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4" />
            Pickup
          </p>
          <p className="break-words text-xl font-medium">{trip.pickup || "Not supplied"}</p>
        </div>
        <div>
          <p className="mb-2 text-sm text-muted-foreground">Destination</p>
          <p className="break-words text-xl font-medium">{trip.destination || "Not supplied"}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Pickup date and time</p>
          <p className="mt-2 font-medium">
            {trip.date || "Not supplied"} {trip.time} (pickup local time)
          </p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Passenger</p>
          <p className="mt-2 font-medium">{trip.name}</p>
          {trip.phone && (
            <a
              href={`tel:${trip.phone}`}
              className="mt-2 inline-flex items-center gap-2 text-primary"
            >
              <Phone className="size-4" />
              {trip.phone}
            </a>
          )}
        </div>
      </section>
      <section className="grid gap-6 border-y border-border py-6 sm:grid-cols-2">
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <UserRound className="size-4" />
            Chauffeur
          </p>
          <p className="font-medium">{trip.chauffeur?.name || "Awaiting chauffeur"}</p>
          {trip.chauffeur?.phone && (
            <a href={`tel:${trip.chauffeur.phone}`} className="mt-2 block text-primary">
              {trip.chauffeur.phone}
            </a>
          )}
        </div>
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <CarFront className="size-4" />
            Vehicle
          </p>
          <p className="font-medium">{trip.vehicle?.model || "Awaiting vehicle"}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {[trip.vehicle?.colour, trip.vehicle?.rego].filter(Boolean).join(" · ")}
          </p>
        </div>
      </section>
      <dl className="grid gap-5 sm:grid-cols-2">
        {Object.entries({
          Passengers: trip.passengers,
          Luggage: trip.luggage,
          "Flight information": trip.flight,
          ...trip.requirements,
          "Journey notes": trip.notes,
        })
          .filter(([, v]) => v)
          .map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-2 whitespace-pre-wrap break-words font-medium">{value}</dd>
            </div>
          ))}
      </dl>
      {trip.access !== "customer" && trip.earning !== undefined && (
        <p className="border-l-2 border-primary pl-4 text-lg font-medium">
          Driver earning <span className="ml-2 text-primary">{money(trip.earning)}</span>
        </p>
      )}
      {(driver || office) && <ProgressControls trip={trip} office={office} onSaved={onSaved} />}
      {driver && (
        <>
          <LocationControl trip={trip} />
          {destination && !trip.cancelled && !["completed", "no_show"].includes(trip.status) && (
            <Button asChild variant="outline">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Navigation />
                Directions to {trip.status === "on_board" ? "destination" : "pickup"}
              </a>
            </Button>
          )}
        </>
      )}
      <TripMap location={trip.location} />
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Trip history</h2>
        {!trip.events.length ? (
          <p className="text-muted-foreground">No progress recorded yet.</p>
        ) : (
          <ol className="divide-y divide-border">
            {trip.events.map((e) => (
              <li key={e.id} className="py-4">
                <p className="font-medium">
                  {TRIP_LABELS[e.status as keyof typeof TRIP_LABELS] ?? e.status}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {tripTime(e.created_at)} · {e.actor}
                  {e.waiting_minutes !== null ? ` · Waited ${e.waiting_minutes} minutes` : ""}
                </p>
                {e.note && <p className="mt-2 whitespace-pre-wrap break-words">{e.note}</p>}
              </li>
            ))}
          </ol>
        )}
      </section>
      {!office && <Registration trip={trip} />}
    </div>
  );
}
