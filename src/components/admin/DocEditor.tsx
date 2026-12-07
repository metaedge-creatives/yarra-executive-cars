import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { X, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useBookings, useCompany, useCustomerRows, useInvoices, usePayments, money, type Invoice } from "@/lib/admin-data";
import { emailInvoice, invoiceTotals, nextNumber, paidFor, type Item } from "@/lib/invoice-actions";
import { prepareInvoicePdf } from "@/lib/pdf";
import { sendDocumentEmail } from "@/lib/finance.functions";

type DocEditorProps = { kind: "invoice" | "quote"; existing?: Invoice; customer?: { name: string; email: string }; initialBookingId?: string; onClose: () => void };
export function DocEditor(props: DocEditorProps) {
  const query = useCompany();
  if (query.isPending || query.isError) return <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/30 p-6"><div className="space-y-4 rounded-lg bg-card p-6"><p role={query.isError ? "alert" : "status"}>{query.isError ? "Company settings could not be loaded." : "Loading document settings..."}</p>{query.isError && <Button onClick={() => void query.refetch()}>Try again</Button>}<Button variant="outline" onClick={props.onClose}>Close</Button></div></div>;
  return <DocEditorForm {...props} />;
}
function DocEditorForm({ kind, existing, customer, initialBookingId, onClose }: DocEditorProps) {
  const qc = useQueryClient();
  const sendDocument = useServerFn(sendDocumentEmail);
  const navigate = useNavigate();
  const bookings = useBookings().data ?? [];
  const customers = useCustomerRows().data ?? [];
  const all = useInvoices().data ?? [];
  const company = useCompany().data;
  const payments = usePayments().data ?? [];
  const gstDefault = Number(company?.gst_percent ?? 10);
  const [gst, setGst] = useState(existing ? Number(existing.gst_percent) : gstDefault);
  const feeDefault = Number((company as { admin_fee_percent?: number } | undefined)?.admin_fee_percent ?? 0);
  const [fee, setFee] = useState(existing ? Number((existing as { admin_fee_percent?: number }).admin_fee_percent ?? 0) : feeDefault);
  const customCharge = useQuery({ queryKey: ["admin", "custom-model-surcharge"], queryFn: async () => {
    const { data, error } = await supabase.from("site_settings").select("custom_model_surcharge").eq("id", 1).maybeSingle();
    if (error) throw error;
    return Number(data?.custom_model_surcharge ?? 0);
  } });
  const [bookingId, setBookingId] = useState(existing?.booking_id ?? initialBookingId ?? "");
  const [name, setName] = useState(existing?.customer_name ?? customer?.name ?? "");
  const [email, setEmail] = useState(existing?.customer_email ?? customer?.email ?? "");
  const [issued, setIssued] = useState(existing?.issued_at ?? new Date().toISOString().slice(0, 10));
  const [due, setDue] = useState(existing?.due_at ?? new Date(Date.now() + (company?.default_due_days ?? 7) * 864e5).toISOString().slice(0, 10));
  const [items, setItems] = useState<Item[]>(existing ? ((existing.items as Item[]) ?? []) : [{ description: "Chauffeured transfer", qty: 1, price: 0 }]);
  const [discount, setDiscount] = useState(existing ? Number(existing.discount ?? 0) : 0);
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [busy, setBusy] = useState(false);
  const [sendAfterSave, setSendAfterSave] = useState(false);

  useEffect(() => {
    if (!existing && initialBookingId && bookings.some((booking) => booking.id === initialBookingId)) pickBooking(initialBookingId);
  }, [initialBookingId, existing, bookings.length, customCharge.data]); // eslint-disable-line react-hooks/exhaustive-deps

  function pickBooking(id: string) {
    setBookingId(id);
    const b = bookings.find((x) => x.id === id);
    if (!b) return;
    setName(b.name); setEmail(b.email);
    const details = (b.details ?? {}) as Record<string, unknown>;
    const requestedModel = String(details["customModel"] ?? "").trim();
    const estimated = typeof details["estimatedFare"] === "number" ? details["estimatedFare"] : 0;
    const fare = Number(b.fare ?? estimated);
    const quoteItems: Item[] = [{ description: `${b.vehicle || "Chauffeured transfer"}: ${b.pickup || ""} → ${b.dropoff || ""} (${b.pickup_date || ""})`.trim(), qty: 1, price: +fare.toFixed(2) }];
    const modelCharge = Number(customCharge.data ?? 0);
    if (requestedModel && modelCharge > 0) quoteItems.push({ description: `Specific model request: ${requestedModel}`, qty: 1, price: modelCharge });
    setItems(quoteItems);
  }
  function pickCustomer(id: string) {
    const c = customers.find((x) => x.id === id);
    if (c) { setName(c.name); setEmail(c.email ?? ""); }
  }
  const gross = items.reduce((s, i) => s + i.qty * i.price, 0);
  const { subtotal, gst: gstAmt, adminFee, total } = invoiceTotals(gross, discount, gst, fee);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { toast.error("Customer name is required."); return; }
    if (!items.some((i) => i.description.trim())) { toast.error("Add at least one line item."); return; }
    if (sendAfterSave && !email.trim()) { toast.error("Add the customer email before sending the quote."); return; }
    if (sendAfterSave && !(total > 0)) { toast.error("Enter the quotation price before sending."); return; }
    setBusy(true);
    const payload = { booking_id: bookingId || null, customer_name: name.trim(), customer_email: email.trim() || null, items, gst_percent: gst, admin_fee_percent: fee, discount: +discount.toFixed(2), subtotal: +subtotal.toFixed(2), total: +total.toFixed(2), issued_at: issued, due_at: due || null, notes: notes || null };
    try {
      const prefix = kind === "quote" ? company?.quote_prefix || "Q-" : company?.invoice_prefix || "YEC-";
      const result = existing
        ? await supabase.from("invoices").update(payload).eq("id", existing.id).select("*").single()
        : await supabase.from("invoices").insert({ ...payload, kind, number: nextNumber(prefix, all) }).select("*").single();
      if (result.error) throw result.error;
      if (!result.data) throw new Error("Document was not saved.");
      const saved = result.data;
      qc.setQueryData(["admin", "invoice", saved.id], saved);
      await qc.invalidateQueries({ queryKey: ["admin"] });
      let pdfReady = false;
      try {
        await prepareInvoicePdf(saved, company, paidFor(saved.id, payments));
        pdfReady = true;
        toast.success(`${saved.number} saved. PDF ready.`);
      } catch { toast.warning("Document saved, but PDF could not be prepared. Use Retry PDF on its page."); }
      if (kind === "quote" && sendAfterSave && pdfReady) {
        const delivered = await emailInvoice(sendDocument, saved, company, 0, { to: email.trim() });
        if (delivered.ok) { toast.success(`${saved.number} emailed to ${email.trim()}.`); await qc.invalidateQueries({ queryKey: ["admin"] }); }
        else toast.warning(`Quote saved, but the email was not sent. ${delivered.error ?? "Try again from the quote page."}`);
      }
      onClose();
      navigate({ to: "/admin/invoices/$id", params: { id: saved.id } });
    } catch (error) { toast.error(error instanceof Error ? error.message : "Document could not be saved."); }
    finally { setBusy(false); }
  }
  const setItem = (i: number, patch: Partial<Item>) => setItems(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-foreground/40 backdrop-blur-sm" onClick={onClose}>
      <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="admin-glass h-full w-full max-w-2xl space-y-5 overflow-y-auto rounded-l-3xl p-8">
        <div className="flex items-center justify-between"><h2 className="font-display text-2xl text-foreground">{existing ? `Edit ${existing.number}` : `New ${kind}`}</h2><Button variant="ghost" type="button" onClick={onClose}><X className="size-5 text-muted-foreground/60" /></Button></div>
        {!existing && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="admin-label">From a booking</span><select value={bookingId} onChange={(e) => pickBooking(e.target.value)} className="admin-input"><option value="">, None ,</option>{bookings.map((b) => <option key={b.id} value={b.id}>{b.name} · {b.pickup_date} · {b.fare ? money(b.fare) : "no fare"}</option>)}</select></label>
            <label className="block"><span className="admin-label">Existing customer</span><select defaultValue="" onChange={(e) => pickCustomer(e.target.value)} className="admin-input"><option value="">, Choose ,</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}{c.email ? ` · ${c.email}` : ""}</option>)}</select></label>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="admin-label">Customer name *</span><input value={name} onChange={(e) => setName(e.target.value)} className="admin-input" /></label>
          <label className="block"><span className="admin-label">Customer email</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="admin-input" /></label>
          <label className="block"><span className="admin-label">Issue date</span><input type="date" value={issued} onChange={(e) => setIssued(e.target.value)} className="admin-input" /></label>
          <label className="block"><span className="admin-label">{kind === "quote" ? "Valid until" : "Due date"}</span><input type="date" value={due} onChange={(e) => setDue(e.target.value)} className="admin-input" /></label>
        </div>
        <div>
          <span className="admin-label">Line items (excl. GST)</span>
          <div className="mt-2 space-y-2">
            <div className="grid grid-cols-[1fr_64px_110px_90px_28px] gap-2 text-[0.6rem] uppercase tracking-widest text-muted-foreground/45"><span>Description</span><span>Qty</span><span>Price</span><span className="text-right">Amount</span><span /></div>
            {items.map((it, i) => (
              <div key={i} className="grid grid-cols-[1fr_64px_110px_90px_28px] items-center gap-2">
                <input value={it.description} onChange={(e) => setItem(i, { description: e.target.value })} className="admin-input !mt-0" />
                <input type="number" min={0} step="1" value={it.qty} onChange={(e) => setItem(i, { qty: Number(e.target.value) })} className="admin-input !mt-0" />
                <input type="number" min={0} step="0.01" value={it.price} onChange={(e) => setItem(i, { price: Number(e.target.value) })} className="admin-input !mt-0" />
                <span className="text-right text-sm text-muted-foreground/80">{money(it.qty * it.price)}</span>
                <Button variant="ghost" type="button" onClick={() => setItems(items.filter((_, j) => j !== i))} className="text-destructive/60 hover:text-destructive"><Trash2 className="size-4" /></Button>
              </div>
            ))}
            <Button variant="ghost" type="button" onClick={() => setItems([...items, { description: "", qty: 1, price: 0 }])} className="inline-flex items-center gap-1 text-sm text-primary hover:text-primary"><Plus className="size-4" /> Add line</Button>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block"><span className="admin-label">Discount (AUD)</span><input type="number" min={0} step="0.01" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="admin-input" /></label>
          <label className="block"><span className="admin-label">GST %</span><input type="number" min={0} step="0.1" value={gst} onChange={(e) => setGst(Number(e.target.value))} className="admin-input" /></label>
          <label className="block"><span className="admin-label">Admin fee %</span><input type="number" min={0} step="0.1" value={fee} onChange={(e) => setFee(Number(e.target.value))} className="admin-input" /></label>
        </div>
        <div className="ml-auto w-64 space-y-1 rounded-lg border border-primary/20 p-4 text-sm">
          <div className="flex justify-between text-muted-foreground/70"><span>Items</span><span>{money(gross)}</span></div>
          {discount > 0 && <div className="flex justify-between text-muted-foreground/70"><span>Discount</span><span>−{money(discount)}</span></div>}
          <div className="flex justify-between text-muted-foreground/70"><span>GST ({gst}%)</span><span>{money(gstAmt)}</span></div>
          {adminFee > 0 && <div className="flex justify-between text-muted-foreground/70"><span>Admin fee ({fee}%)</span><span>{money(adminFee)}</span></div>}
          <div className="flex justify-between border-t border-primary/20 pt-2 font-display text-lg text-foreground"><span>Total</span><span className="text-primary">{money(total)}</span></div>
        </div>
        <label className="block"><span className="admin-label">Notes (shown on the document)</span><textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="admin-input" /></label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button variant="ghost" disabled={busy} onClick={() => setSendAfterSave(false)} className="btn-outline-light flex-1 justify-center">{busy && !sendAfterSave ? "Saving…" : existing ? "Save changes" : `Create ${kind}`}</Button>
          {kind === "quote" && <Button variant="ghost" disabled={busy} onClick={() => setSendAfterSave(true)} className="btn-gold flex-1 justify-center">{busy && sendAfterSave ? "Saving & emailing…" : "Save & email quote"}</Button>}
        </div>
      </form>
    </div>
  );
}
