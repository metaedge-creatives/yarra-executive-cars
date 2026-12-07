import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CreditCard, MapPin, Copy, Save, Trash2, CheckCircle2, Lock, Banknote } from "lucide-react";
import { toast } from "sonner";
import { PageTitle, Panel } from "./ui";
import { Button } from "@/components/ui/button";
import { getIntegrations, saveStripe, removeStripe, saveMapsKey } from "@/lib/payments.functions";

export function Integrations() {
  const qc = useQueryClient();
  const load = useServerFn(getIntegrations);
  const save = useServerFn(saveStripe);
  const remove = useServerFn(removeStripe);
  const saveMaps = useServerFn(saveMapsKey);
  const { data } = useQuery({ queryKey: ["admin", "integrations"], queryFn: () => load() });
  const [enabled, setEnabled] = useState(true);
  const [sk, setSk] = useState(""); const [pk, setPk] = useState(""); const [wh, setWh] = useState(""); const [maps, setMaps] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (data) setEnabled(data.stripe.secret_hint ? data.stripe.enabled : true); }, [data]);
  const [origin, setOrigin] = useState(""); useEffect(() => setOrigin(window.location.origin), []);
  const hook = `${origin.includes("localhost") || origin.includes("preview") ? "https://yarraexecutivecars.com" : origin}/api/public/pay/stripe`;
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "integrations"] });
  const connected = !!data?.stripe.secret_hint;

  async function onSave() {
    setBusy(true);
    try { const r = await save({ data: { enabled, secret_key: sk, publishable_key: pk, webhook_secret: wh } }); r.ok ? toast.success(r.message) : toast.error(r.message); if (r.ok) { setSk(""); setPk(""); setWh(""); refresh(); } }
    catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }
  async function onMaps(k: string) {
    const r = await saveMaps({ data: { key: k } }); r.ok ? toast.success(r.message) : toast.error(r.message); if (r.ok) { setMaps(""); refresh(); }
  }

  return <div>
    <PageTitle eyebrow="Finance" title="Online payments" />
    <div className="grid gap-6 xl:grid-cols-2">
      <Panel className="space-y-5 p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3"><span className="admin-notice-icon is-booking"><CreditCard className="size-5" /></span><div><h2 className="text-lg font-semibold">Stripe card payments</h2><p className="text-sm text-muted-foreground">Customers pay bookings by card on a secure Stripe page.</p></div></div>
          <span className={`shrink-0 rounded-full px-3 py-1 text-sm ${connected && data?.stripe.enabled ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{connected ? (data?.stripe.enabled ? `Active · ${data.stripe.mode}` : "Switched off") : "Not connected"}</span>
        </div>
        <label className="block"><span className="admin-label">Secret key {data?.stripe.secret_hint && <span className="text-muted-foreground">(saved {data.stripe.secret_hint})</span>}</span><input type="password" autoComplete="off" value={sk} onChange={e => setSk(e.target.value)} placeholder="sk_live_... or sk_test_..." className="admin-input" /></label>
        <label className="block"><span className="admin-label">Publishable key {data?.stripe.publishable_hint && <span className="text-muted-foreground">(saved {data.stripe.publishable_hint})</span>}</span><input type="password" autoComplete="off" value={pk} onChange={e => setPk(e.target.value)} placeholder="pk_live_... or pk_test_..." className="admin-input" /></label>
        <label className="block"><span className="admin-label">Webhook signing secret {data?.stripe.webhook_hint && <span className="text-muted-foreground">(saved {data.stripe.webhook_hint})</span>}</span><input type="password" autoComplete="off" value={wh} onChange={e => setWh(e.target.value)} placeholder="whsec_..." className="admin-input" /></label>
        <div><span className="admin-label">Webhook address (paste in Stripe)</span><div className="flex gap-2"><input readOnly value={hook} className="admin-input" /><Button variant="outline" onClick={() => { navigator.clipboard.writeText(hook); toast.success("Copied"); }} aria-label="Copy webhook address"><Copy className="size-4" /></Button></div></div>
        <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={enabled} onChange={e => setEnabled(e.target.checked)} className="size-4 accent-[var(--primary)]" />Accept card payments</label>
        <div className="flex flex-wrap gap-2"><Button onClick={onSave} disabled={busy}><Save className="size-4" />{busy ? "Checking..." : "Save & test"}</Button>{connected && <Button variant="outline" onClick={async () => { await remove(); toast.success("Stripe removed"); refresh(); }}><Trash2 className="size-4" />Remove</Button>}</div>
        <div className="rounded-2xl bg-primary/[0.06] p-4 text-sm leading-relaxed text-muted-foreground">
          <p className="mb-1 flex items-center gap-2 font-semibold text-foreground"><Lock className="size-4 text-primary" />How to connect</p>
          1. In Stripe, open Developers, then API keys, and copy the Secret key and Publishable key into the fields above.<br />
          2. Developers, Webhooks, Add endpoint: paste the address above and choose the event checkout.session.completed.<br />
          3. Copy that endpoint's Signing secret here, then Save & test. The connection is checked automatically. Keys are kept on the server and never shown again.
        </div>
      </Panel>
      <div className="space-y-6">
        <Panel className="space-y-5 p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3"><span className="admin-notice-icon is-chat"><MapPin className="size-5" /></span><div><h2 className="text-lg font-semibold">Google Maps</h2><p className="text-sm text-muted-foreground">Real driving distance and duration for fare estimates.</p></div></div>
            <span className={`shrink-0 rounded-full px-3 py-1 text-sm ${data?.maps_hint ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{data?.maps_hint ? "Key saved" : "Not connected"}</span>
          </div>
          <label className="block"><span className="admin-label">Routes API key {data?.maps_hint && <span className="text-muted-foreground">(saved {data.maps_hint})</span>}</span><input type="password" autoComplete="off" value={maps} onChange={e => setMaps(e.target.value)} placeholder="AIza..." className="admin-input" /></label>
          <div className="flex gap-2"><Button onClick={() => onMaps(maps)} disabled={!maps}><Save className="size-4" />Save key</Button>{data?.maps_hint && <Button variant="outline" onClick={() => onMaps("")}><Trash2 className="size-4" />Remove</Button>}</div>
          <p className="text-sm text-muted-foreground">Enable billing and Routes API in Google Cloud. Restrict this key to Routes API, not website referrers, because route calculations run privately. Save approved rates under Fare settings.</p>
        </Panel>
        <Panel className="space-y-2 p-6">
          <div className="flex items-center gap-3"><span className="admin-notice-icon is-pay"><Banknote className="size-5" /></span><div><h2 className="text-lg font-semibold">Cash, PayID, EFT and Cab Charge</h2><p className="text-sm text-muted-foreground">Create an unpaid invoice from a booking for any of these methods. Mark it paid only after the money is in.</p></div></div>
          <p className="flex items-center gap-2 pt-2 text-sm text-primary"><CheckCircle2 className="size-4" />Ready</p>
        </Panel>
      </div>
    </div>
  </div>;
}
