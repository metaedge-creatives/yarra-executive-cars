import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, ExternalLink, Mail, MessageSquare, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getOfficeTrip, setDriverEarning, sendCustomerTripEmail } from "@/lib/trip.functions";
import { tripUrl } from "@/lib/trips";
import { TripSheet } from "@/components/trips/TripSheet";
export function TripPanel({ id }: { id: string }) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["office-trip", id],
    queryFn: () => getOfficeTrip({ data: { id } }),
    refetchInterval: 20000,
  });
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(
    () => setAmount(query.data?.view.earning !== undefined ? String(query.data.view.earning) : ""),
    [query.data?.view.earning],
  );
  async function save(clear = false) {
    setBusy(true);
    setMessage("");
    try {
      await setDriverEarning({
        data: { id, amount: clear || amount.trim() === "" ? null : Number(amount) },
      });
      if (clear) setAmount("");
      await qc.invalidateQueries({ queryKey: ["office-trip", id] });
      setMessage("Driver earning saved.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Earning could not be saved.");
    } finally {
      setBusy(false);
    }
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setMessage("Link copied.");
    } catch {
      setMessage("The link could not be copied.");
    }
  }
  async function emailCustomer() {
    setBusy(true);
    setMessage("");
    try {
      const result = await sendCustomerTripEmail({ data: { id, force: true } });
      setMessage(result.message);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Customer email could not be sent.");
    } finally { setBusy(false); }
  }
  if (query.isPending) return <p role="status">Loading trip panel…</p>;
  if (query.error || !query.data)
    return (
      <p role="alert" className="text-destructive">
        Trip panel could not be loaded.
      </p>
    );
  const { view, driverToken, customerToken } = query.data;
  return (
    <section className="space-y-8 border-t border-border pt-8">
      <div className="grid gap-6 sm:grid-cols-2">
        {(["driver", "customer"] as const).map((kind) => {
          const url = tripUrl(kind === "driver" ? driverToken : customerToken);
          const body = `Yarra Executive Cars\nBooking ${view.reference}\nPassenger: ${view.name}\nJourney: ${view.pickup} to ${view.destination}\nPickup: ${view.date} ${view.time}\nChauffeur: ${view.chauffeur?.name ?? "Awaiting chauffeur"}\nVehicle: ${view.vehicle?.model ?? "Awaiting vehicle"}\nPrivate ${kind} trip link: ${url}\n${kind === "driver" ? "You can create your driver login from your private trip page." : "You may create an account from your private trip page."}`;
          const disabled = kind === "driver" && !view.chauffeur;
          return (
            <div key={kind} className="space-y-3">
              <h2 className="text-lg font-semibold">
                {kind === "driver" ? "Driver link" : "Customer link"}
              </h2>
              <div className="flex flex-wrap gap-2">
                {kind === "customer" && <Button variant="outline" disabled={busy} onClick={() => void emailCustomer()}><Mail />Email customer</Button>}
                <Button variant="outline" disabled={disabled} onClick={() => void copy(url)}>
                  <Copy />
                  Copy link
                </Button>
                {!disabled && (
                  <>
                    <Button asChild variant="outline">
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink />
                        Open trip
                      </a>
                    </Button>
                    <Button asChild variant="outline">
                      <a
                        href={`mailto:?subject=${encodeURIComponent(`Trip ${view.reference}`)}&body=${encodeURIComponent(body)}`}
                      >
                        <Mail />
                        Prepare email
                      </a>
                    </Button>
                    <Button asChild variant="outline">
                      <a href={`sms:?body=${encodeURIComponent(body)}`}>
                        <MessageSquare />
                        Prepare text
                      </a>
                    </Button>
                  </>
                )}
              </div>
              {disabled && (
                <p className="text-sm text-muted-foreground">Assign a chauffeur first.</p>
              )}
            </div>
          );
        })}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
        className="flex flex-wrap items-end gap-3"
      >
        <label className="min-w-0 flex-1 text-sm font-medium">
          Driver earning (AUD)
          <input
            aria-label="Driver earning (AUD)"
            type="number"
            min={0}
            max={100000}
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="admin-input mt-2"
          />
        </label>
        <Button disabled={busy} type="submit">
          <Save />
          Save earning
        </Button>
        <Button disabled={busy} type="button" variant="outline" onClick={() => void save(true)}>
          Clear amount
        </Button>
      </form>
      {message && (
        <p role="status" className="break-words text-sm">
          {message}
        </p>
      )}
      <TripSheet
        trip={{ ...view, token: driverToken }}
        office
        onSaved={() => void qc.invalidateQueries({ queryKey: ["office-trip", id] })}
      />
    </section>
  );
}
