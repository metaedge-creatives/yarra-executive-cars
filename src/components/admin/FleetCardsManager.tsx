import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Eye, EyeOff, ImagePlus, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { PageTitle, Panel, Empty } from "./ui";
import { fileToDataUrl } from "@/lib/fleet";
import { cardImage } from "@/components/site/fleet-cards";
import { appConfirm } from "@/components/ui/app-dialog";

type Row = { id: string; brand: string; model: string; type: string; note: string; image_url: string | null; asset_key: string | null; passengers: number | null; luggage: number | null; visible: boolean; sort_order: number };
type Form = { id?: string; brand: string; model: string; type: string; note: string; image_url: string | null; asset_key: string | null; passengers: string; luggage: string; visible: boolean };
const TYPES = ["Sedan", "SUV", "People mover", "Prestige", "Sports"];
const blank: Form = { brand: "", model: "", type: "Sedan", note: "", image_url: null, asset_key: null, passengers: "", luggage: "", visible: true };
const KEY = ["admin", "fleet_cards"];

export function FleetCardsManager() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: KEY, queryFn: async () => { const { data, error } = await supabase.from("fleet_cards").select("*").order("sort_order").order("created_at"); if (error) throw error; return data as Row[]; } });
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const rows = q.data ?? [];
  const refresh = () => Promise.all([qc.invalidateQueries({ queryKey: KEY }), qc.invalidateQueries({ queryKey: ["public", "fleet_cards"] })]);

  async function move(i: number, dir: -1 | 1) {
    const j = i + dir; if (j < 0 || j >= rows.length || busy) return;
    const next = [...rows]; [next[i], next[j]] = [next[j]!, next[i]!];
    setBusy(true);
    const results = await Promise.all(next.map((r, k) => supabase.from("fleet_cards").update({ sort_order: k + 1 }).eq("id", r.id)));
    setBusy(false);
    if (results.some((r) => r.error)) toast.error("Order could not be saved"); else toast.success("Order updated");
    await refresh();
  }
  async function toggle(r: Row) {
    const { error } = await supabase.from("fleet_cards").update({ visible: !r.visible }).eq("id", r.id);
    if (error) toast.error(error.message); else toast.success(r.visible ? "Hidden from website" : "Shown on website");
    await refresh();
  }
  async function remove(r: Row) {
    if (!(await appConfirm(`Delete ${r.brand} ${r.model} from the Fleet page?`))) return;
    const { error } = await supabase.from("fleet_cards").delete().eq("id", r.id);
    if (error) toast.error(error.message); else toast.success("Car removed");
    await refresh();
  }
  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!form) return;
    if (!form.brand.trim() || !form.model.trim()) return void toast.error("Enter the make and model");
    if (!form.image_url && !form.asset_key) return void toast.error("Upload a car photo");
    const num = (v: string) => (v.trim() === "" ? null : Math.max(0, Math.round(Number(v))));
    const payload = { brand: form.brand.trim(), model: form.model.trim(), type: form.type, note: form.note.trim(), image_url: form.image_url, asset_key: form.asset_key, passengers: num(form.passengers), luggage: num(form.luggage), visible: form.visible };
    setBusy(true);
    const { error } = form.id
      ? await supabase.from("fleet_cards").update(payload).eq("id", form.id)
      : await supabase.from("fleet_cards").insert({ ...payload, sort_order: (rows.at(-1)?.sort_order ?? 0) + 1 });
    setBusy(false);
    if (error) return void toast.error(error.message);
    toast.success(form.id ? "Car updated" : "Car added to the Fleet page");
    setForm(null); await refresh();
  }
  const edit = (r: Row) => setForm({ id: r.id, brand: r.brand, model: r.model, type: r.type, note: r.note, image_url: r.image_url, asset_key: r.asset_key, passengers: r.passengers?.toString() ?? "", luggage: r.luggage?.toString() ?? "", visible: r.visible });

  return <div>
    <PageTitle eyebrow="Website" title="Fleet page cars" action={<Button onClick={() => setForm(blank)}><Plus className="size-4" />Add car</Button>} />
    <p className="mb-6 max-w-3xl border-l-2 border-primary pl-4 text-base text-muted-foreground">These cards appear on the public Fleet page in this order. Use the arrows to move a card up or down, or the eye to hide it.</p>
    <Panel className="overflow-hidden">
      {q.isPending ? <Empty text="Loading cars..." /> : q.isError ? <p role="alert" className="p-6 text-destructive">Cars could not be loaded.</p> : !rows.length ? <Empty text="No cars yet." /> :
        <ul className="divide-y divide-border">{rows.map((r, i) => <li key={r.id} className={`flex flex-wrap items-center gap-4 p-4 ${r.visible ? "" : "opacity-55"}`}>
          <div className="flex flex-col"><Button variant="ghost" size="icon" aria-label="Move up" disabled={i === 0 || busy} onClick={() => move(i, -1)}><ArrowUp className="size-4" /></Button><Button variant="ghost" size="icon" aria-label="Move down" disabled={i === rows.length - 1 || busy} onClick={() => move(i, 1)}><ArrowDown className="size-4" /></Button></div>
          <span className="w-6 text-center text-muted-foreground">{i + 1}</span>
          {cardImage(r) ? <img src={cardImage(r)} alt="" className="h-16 w-28 rounded-md border border-border bg-secondary/60 object-contain" /> : <div className="h-16 w-28 rounded-md border border-dashed border-border" />}
          <div className="min-w-0 flex-1"><p className="text-sm text-primary">{r.brand} · {r.type}</p><p className="text-lg font-medium">{r.model}</p><p className="truncate text-sm text-muted-foreground">{r.note}</p></div>
          <div className="flex"><Button variant="ghost" size="icon" aria-label={r.visible ? "Hide" : "Show"} onClick={() => toggle(r)}>{r.visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}</Button><Button variant="ghost" size="icon" aria-label="Edit" onClick={() => edit(r)}><Pencil className="size-4" /></Button><Button variant="ghost" size="icon" aria-label="Delete" onClick={() => remove(r)}><Trash2 className="size-4 text-destructive" /></Button></div>
        </li>)}</ul>}
    </Panel>
    {form && <div className="fixed inset-0 z-50 flex justify-end bg-foreground/30" onClick={() => setForm(null)}>
      <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="h-full w-full max-w-lg space-y-4 overflow-y-auto bg-background p-6 shadow-soft">
        <div className="flex items-center justify-between"><h2 className="text-xl font-semibold">{form.id ? "Edit car" : "Add car"}</h2><Button type="button" variant="ghost" size="icon" aria-label="Close" onClick={() => setForm(null)}><X className="size-4" /></Button></div>
        <label className="block cursor-pointer"><span className="admin-label">Car photo</span>
          <div className="mt-1 flex aspect-[16/10] items-center justify-center overflow-hidden rounded-lg border border-dashed border-border bg-secondary/40">{cardImage(form) ? <img src={cardImage(form)} alt="" className="h-full w-full object-contain" /> : <span className="flex items-center gap-2 text-muted-foreground"><ImagePlus className="size-5" />Upload image</span>}</div>
          <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { setForm({ ...form, image_url: await fileToDataUrl(f, 1400), asset_key: null }); } catch { toast.error("Could not read that image"); } }} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="admin-label">Make</span><input className="admin-input" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="Mercedes-Benz" /></label>
          <label><span className="admin-label">Model</span><input className="admin-input" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="S-Class" /></label>
          <label><span className="admin-label">Body style</span><select className="admin-input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{[...new Set([...TYPES, form.type])].map((t) => <option key={t}>{t}</option>)}</select></label>
          <label className="flex items-end gap-2 pb-3"><input type="checkbox" checked={form.visible} onChange={(e) => setForm({ ...form, visible: e.target.checked })} />Show on website</label>
          <label><span className="admin-label">Passengers</span><input type="number" min="0" className="admin-input" value={form.passengers} onChange={(e) => setForm({ ...form, passengers: e.target.value })} /></label>
          <label><span className="admin-label">Luggage (bags)</span><input type="number" min="0" className="admin-input" value={form.luggage} onChange={(e) => setForm({ ...form, luggage: e.target.value })} /></label>
        </div>
        <label className="block"><span className="admin-label">Short description</span><textarea rows={3} className="admin-input" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></label>
        <Button type="submit" disabled={busy} className="w-full">{busy ? "Saving..." : form.id ? "Save changes" : "Add to Fleet page"}</Button>
      </form>
    </div>}
  </div>;
}
