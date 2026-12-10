import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CreditCard, MapPin, Copy, Save, Trash2, CheckCircle2, Lock, Banknote } from "lucide-react";
import { toast } from "sonner";
import { PageTitle, Panel } from "./ui";
import { Button } from "@/components/ui/button";
import { useCompany } from "@/lib/admin-data";
import { supabase } from "@/integrations/supabase/client";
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
        <TransferDetails />
      </div>
    </div>
  </div>;
}

const TRANSFER_FIELDS = [
  { key: "payid", label: "PayID (mobile, email or ABN)", placeholder: "e.g. 0400 000 000" },
  { key: "payid_name", label: "PayID name customers will see", placeholder: "Name registered with your bank" },
  { key: "bank_account_name", label: "Bank account name", placeholder: "" },
  { key: "bank_bsb", label: "BSB", placeholder: "000 000" },
  { key: "bank_account_number", label: "Account number", placeholder: "" },
] as const;
type TransferKey = (typeof TRANSFER_FIELDS)[number]["key"];

/** PayID and bank account details shown to customers who choose PayID or EFT. */
export function TransferDetails() {
  const qc = useQueryClient();
  const { data: company } = useCompany();
  const [form, setForm] = useState<Record<TransferKey, string>>({ payid: "", payid_name: "", bank_account_name: "", bank_bsb: "", bank_account_number: "" });
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState(true);
  useEffect(() => { if (company) setEnabled(company.payid_enabled !== false); }, [company]);
  useEffect(() => { if (company) setForm({ payid: company.payid, payid_name: company.payid_name, bank_account_name: company.bank_account_name, bank_bsb: company.bank_bsb, bank_account_number: company.bank_account_number }); }, [company]);
  const payidReady = !!company?.payid.trim(); const bankReady = !!(company?.bank_bsb.trim() && company.bank_account_number.trim());
  async function onSave() {
    const clean = Object.fromEntries(TRANSFER_FIELDS.map(f => [f.key, form[f.key].trim().slice(0, 120)])) as Record<TransferKey, string>;
    if (clean.bank_bsb && !/^\d{3}[\s-]?\d{3}$/.test(clean.bank_bsb)) return void toast.error("A BSB has six digits, such as 014 111.");
    if (clean.bank_account_number && !/^[\d\s-]{5,20}$/.test(clean.bank_account_number)) return void toast.error("Check the account number: digits only.");
    setBusy(true);
    const { data, error } = await supabase.from("company_settings").update({ ...clean, payid_enabled: enabled }).eq("id", 1).select("id");
    setBusy(false);
    if (error || !data?.length) return void toast.error(error?.message ?? "Only the owner can change payment details.");
    toast.success("PayID and bank details saved"); qc.invalidateQueries({ queryKey: ["admin", "company_settings"] }); qc.invalidateQueries({ queryKey: ["admin", "records", "company_settings"] });
  }
  return <Panel className="space-y-5 p-6">
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-3"><span className="admin-notice-icon is-pay"><Banknote className="size-5" /></span><div><h2 className="text-lg font-semibold">PayID and bank transfer</h2><p className="text-sm text-muted-foreground">Shown to customers who choose PayID or EFT, on their booking confirmation, invoice email and invoice PDF.</p></div></div>
      <span className={`shrink-0 rounded-full px-3 py-1 text-sm ${payidReady || bankReady ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{payidReady && bankReady ? "PayID and EFT ready" : payidReady ? "PayID ready" : bankReady ? "EFT ready" : "Not set"}</span>
    </div>
    <label className="flex items-center justify-between gap-4 rounded-xl border border-border p-4"><span><span className="block font-medium">Offer PayID to customers</span><span className="block text-sm text-muted-foreground">When off, PayID is removed from the booking forms and live chat.</span></span><input type="checkbox" className="size-5 shrink-0" aria-label="Offer PayID to customers" checked={enabled} onChange={e => setEnabled(e.target.checked)} /></label>
    <div className="grid gap-4 sm:grid-cols-2">{TRANSFER_FIELDS.map(f => <label key={f.key} className={`block ${f.key === "bank_account_name" ? "sm:col-span-2" : ""}`}><span className="admin-label">{f.label}</span><input value={form[f.key]} onChange={e => setForm(v => ({ ...v, [f.key]: e.target.value }))} placeholder={f.placeholder} maxLength={120} autoComplete="off" className="admin-input" /></label>)}</div>
    <Button onClick={onSave} disabled={busy || !company}><Save className="size-4" />{busy ? "Saving..." : "Save details"}</Button>
    <p className="flex items-start gap-2 rounded-2xl bg-primary/[0.06] p-4 text-sm leading-relaxed text-muted-foreground"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" /><span>Customers pay with their booking number as the reference. Banks do not tell the website when a PayID or transfer arrives, so check your bank first. Approve PayID payments and view customer receipts under PayID payments. For EFT, cash and Cab Charge, open the booking and press "received: mark as paid".</span></p>
  </Panel>;
}
