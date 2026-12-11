import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Eye, EyeOff, ImagePlus, LoaderCircle, Pencil, Plus, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { RichEditor } from "./RichEditor";
import { PageTitle, Panel, Empty } from "./ui";
import { fileToCompressedDataUrl } from "@/lib/image-utils";
import { appAlert, appConfirm } from "@/components/ui/app-dialog";
import { parseFaqs, parseHighlights, SITE_URL, type Faq, type Highlight } from "@/lib/locations";
import { locationHeroes, locationImage } from "@/components/site/location-assets";

type Row = { id: string; slug: string; suburb: string; region: string; postcode: string; seo_title: string; meta_description: string; headline: string; intro: string; content: string; highlights: Highlight[]; faqs: Faq[]; nearby: string[]; hero_key: string | null; hero_url: string | null; latitude: number | null; longitude: number | null; published: boolean; sort_order: number };
type Draft = Omit<Row, "id"> & { id?: string };
const blank: Draft = { slug: "", suburb: "", region: "", postcode: "", seo_title: "", meta_description: "", headline: "", intro: "", content: "<h2>Chauffeured travel in your suburb</h2><p>Describe the journeys people take from here.</p>", highlights: [], faqs: [], nearby: [], hero_key: "city", hero_url: null, latitude: null, longitude: null, published: true, sort_order: 0 };
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
const input = "h-11 w-full rounded-xl border border-border bg-background px-3 text-base outline-none focus:border-primary";
const area = `${input} h-auto py-2`;
const COLS = "id,slug,suburb,region,postcode,seo_title,meta_description,headline,intro,content,highlights,faqs,nearby,hero_key,hero_url,latitude,longitude,published,sort_order";

function Counter({ value, ideal }: { value: string; ideal: [number, number] }) {
  const n = value.length; const ok = n >= ideal[0] && n <= ideal[1];
  return <span className={`text-xs ${ok ? "text-primary" : "text-muted-foreground"}`}>{n} characters · aim for {ideal[0]} to {ideal[1]}</span>;
}

export function LocationsManager() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [edit, setEdit] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const upload = useRef<HTMLInputElement>(null);

  const load = async () => {
    const { data, error } = await supabase.from("location_pages").select(COLS).order("sort_order").order("suburb");
    if (error) return appAlert(error.message);
    setRows((data ?? []).map((r) => ({ ...r, highlights: parseHighlights(r.highlights), faqs: parseFaqs(r.faqs), nearby: r.nearby ?? [] })));
  };
  useEffect(() => { load(); }, []);

  const move = async (i: number, d: -1 | 1) => {
    if (!rows) return; const j = i + d; if (j < 0 || j >= rows.length) return;
    const next = [...rows]; const a = next[i], b = next[j]; if (!a || !b) return; next[i] = b; next[j] = a; setRows(next);
    const results = await Promise.all(next.map((p, k) => p.sort_order === k ? null : supabase.from("location_pages").update({ sort_order: k }).eq("id", p.id)));
    const failed = results.find((r) => r?.error); if (failed?.error) appAlert(failed.error.message);
    load();
  };
  const togglePublished = async (r: Row) => { const { error } = await supabase.from("location_pages").update({ published: !r.published }).eq("id", r.id); if (error) appAlert(error.message); load(); };
  const remove = async (r: Row) => { if (!(await appConfirm(`Delete the ${r.suburb} page? This cannot be undone.`))) return; const { error } = await supabase.from("location_pages").delete().eq("id", r.id); if (error) appAlert(error.message); load(); };

  const save = async () => {
    if (!edit) return;
    const slug = slugify(edit.slug || edit.suburb);
    if (!edit.suburb.trim() || !slug) return appAlert("Please add the suburb name.");
    setBusy(true);
    const row = {
      slug, suburb: edit.suburb.trim(), region: edit.region.trim(), postcode: edit.postcode.trim(),
      seo_title: edit.seo_title.trim(), meta_description: edit.meta_description.trim(), headline: edit.headline.trim(), intro: edit.intro.trim(), content: edit.content,
      highlights: edit.highlights.filter((h) => h.title.trim() || h.text.trim()), faqs: edit.faqs.filter((f) => f.q.trim() && f.a.trim()),
      nearby: edit.nearby.filter((s) => s !== slug), hero_key: edit.hero_key, hero_url: edit.hero_url,
      latitude: edit.latitude, longitude: edit.longitude, published: edit.published,
    };
    const { error } = edit.id ? await supabase.from("location_pages").update(row).eq("id", edit.id) : await supabase.from("location_pages").insert({ ...row, sort_order: rows?.length ?? 0 });
    setBusy(false);
    if (error) return appAlert(error.message.includes("slug") ? "Another suburb page already uses this web address. Change it." : error.message);
    setEdit(null); load();
  };

  if (edit) {
    const set = (patch: Partial<Draft>) => setEdit((v) => v && { ...v, ...patch });
    const slug = slugify(edit.slug || edit.suburb);
    const title = edit.seo_title || `${edit.suburb || "Suburb"} Chauffeur Service | Yarra Executive Cars`;
    const preview = locationImage({ heroUrl: edit.hero_url, heroKey: edit.hero_key });
    return <div>
      <button type="button" onClick={() => setEdit(null)} className="mb-5 inline-flex items-center gap-2 text-base text-primary"><ArrowLeft className="size-4" />All suburb pages</button>
      <PageTitle eyebrow="Suburb pages" title={edit.id ? `Edit ${edit.suburb}` : "New suburb page"} action={<button type="button" disabled={busy} onClick={save} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-base text-primary-foreground disabled:opacity-60">{busy && <LoaderCircle className="size-4 animate-spin" />}Save page</button>} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          <Panel className="space-y-4 p-5">
            <h3 className="text-lg font-medium">Page content</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block text-sm sm:col-span-1">Suburb<input className={`${input} mt-1`} value={edit.suburb} onChange={(e) => set({ suburb: e.target.value, ...(edit.id ? {} : { slug: slugify(e.target.value) }) })} /></label>
              <label className="block text-sm">Area label<input className={`${input} mt-1`} placeholder="East" value={edit.region} onChange={(e) => set({ region: e.target.value })} /></label>
              <label className="block text-sm">Postcode<input className={`${input} mt-1`} value={edit.postcode} onChange={(e) => set({ postcode: e.target.value })} /></label>
            </div>
            <label className="block text-sm">Headline line<input className={`${input} mt-1`} placeholder="A considered ride from the west." value={edit.headline} onChange={(e) => set({ headline: e.target.value })} /></label>
            <label className="block text-sm">Introduction<textarea rows={3} className={`${area} mt-1`} value={edit.intro} onChange={(e) => set({ intro: e.target.value })} /></label>
            <div className="text-sm">Main story<div className="admin-blog-editor mt-1"><RichEditor key={edit.id ?? "new"} initial={edit.content} onChange={(html) => set({ content: html })} /></div></div>
          </Panel>
          <Panel className="space-y-4 p-5">
            <div className="flex items-center justify-between gap-3"><h3 className="text-lg font-medium">Local journey highlights</h3><button type="button" onClick={() => set({ highlights: [...edit.highlights, { title: "", text: "" }] })} className="inline-flex items-center gap-2 text-sm text-primary"><Plus className="size-4" />Add</button></div>
            {edit.highlights.map((h, i) => <div key={i} className="grid gap-2 rounded-xl border border-border p-3 sm:grid-cols-[200px_minmax(0,1fr)_auto]">
              <input className={input} placeholder="Title" value={h.title} onChange={(e) => set({ highlights: edit.highlights.map((x, k) => k === i ? { ...x, title: e.target.value } : x) })} />
              <input className={input} placeholder="Short description" value={h.text} onChange={(e) => set({ highlights: edit.highlights.map((x, k) => k === i ? { ...x, text: e.target.value } : x) })} />
              <button type="button" aria-label="Remove highlight" onClick={() => set({ highlights: edit.highlights.filter((_, k) => k !== i) })} className="grid size-11 place-items-center rounded-lg text-destructive hover:bg-muted"><X className="size-4" /></button>
            </div>)}
          </Panel>
          <Panel className="space-y-4 p-5">
            <div className="flex items-center justify-between gap-3"><h3 className="text-lg font-medium">Questions and answers</h3><button type="button" onClick={() => set({ faqs: [...edit.faqs, { q: "", a: "" }] })} className="inline-flex items-center gap-2 text-sm text-primary"><Plus className="size-4" />Add</button></div>
            {edit.faqs.map((f, i) => <div key={i} className="space-y-2 rounded-xl border border-border p-3">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2"><input className={input} placeholder="Question" value={f.q} onChange={(e) => set({ faqs: edit.faqs.map((x, k) => k === i ? { ...x, q: e.target.value } : x) })} /><button type="button" aria-label="Remove question" onClick={() => set({ faqs: edit.faqs.filter((_, k) => k !== i) })} className="grid size-11 place-items-center rounded-lg text-destructive hover:bg-muted"><X className="size-4" /></button></div>
              <textarea rows={2} className={area} placeholder="Answer" value={f.a} onChange={(e) => set({ faqs: edit.faqs.map((x, k) => k === i ? { ...x, a: e.target.value } : x) })} />
            </div>)}
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel className="space-y-4 p-5">
            <h3 className="text-lg font-medium">Search engines</h3>
            <div className="rounded-xl border border-border bg-background p-4"><p className="truncate text-xs text-muted-foreground">{SITE_URL.replace("https://", "")} › locations › {slug || "..."}</p><p className="mt-1 line-clamp-2 text-lg leading-snug text-primary">{title}</p><p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{edit.meta_description || "Add a description to control how this page appears in search results."}</p></div>
            <label className="block text-sm">Search title<input className={`${input} mt-1`} value={edit.seo_title} onChange={(e) => set({ seo_title: e.target.value })} /><Counter value={edit.seo_title} ideal={[30, 60]} /></label>
            <label className="block text-sm">Search description<textarea rows={4} className={`${area} mt-1`} value={edit.meta_description} onChange={(e) => set({ meta_description: e.target.value })} /><Counter value={edit.meta_description} ideal={[120, 160]} /></label>
            <label className="block text-sm">Web address<input className={`${input} mt-1`} value={edit.slug} onChange={(e) => set({ slug: e.target.value })} /><span className="mt-1 block text-xs text-muted-foreground">/locations/{slug || "..."}</span></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm">Latitude<input type="number" step="any" className={`${input} mt-1`} value={edit.latitude ?? ""} onChange={(e) => set({ latitude: e.target.value === "" ? null : Number(e.target.value) })} /></label>
              <label className="block text-sm">Longitude<input type="number" step="any" className={`${input} mt-1`} value={edit.longitude ?? ""} onChange={(e) => set({ longitude: e.target.value === "" ? null : Number(e.target.value) })} /></label>
            </div>
            <p className="text-xs text-muted-foreground">The page tells search engines it is a local business serving {edit.suburb || "this suburb"}.</p>
          </Panel>
          <Panel className="space-y-3 p-5">
            <h3 className="text-lg font-medium">Main photo</h3>
            <img src={preview.src} alt="" className="aspect-[3/2] w-full rounded-xl object-cover" />
            <div className="grid grid-cols-3 gap-2">{Object.entries(locationHeroes).map(([key, h]) => <button key={key} type="button" title={h.label} onClick={() => set({ hero_key: key, hero_url: null })} className={`overflow-hidden rounded-lg border-2 ${!edit.hero_url && edit.hero_key === key ? "border-primary" : "border-transparent"}`}><img src={h.small} alt={h.label} className="aspect-[3/2] w-full object-cover" /></button>)}</div>
            <button type="button" onClick={() => upload.current?.click()} className="inline-flex items-center gap-2 text-sm text-primary"><ImagePlus className="size-4" />Upload your own photo</button>
            <input ref={upload} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) set({ hero_url: await fileToCompressedDataUrl(f, 1600, 0.8) }); }} />
          </Panel>
          <Panel className="space-y-3 p-5">
            <h3 className="text-lg font-medium">Nearby suburbs</h3>
            <div className="flex flex-wrap gap-2">{(rows ?? []).filter((r) => r.slug !== slug).map((r) => { const on = edit.nearby.includes(r.slug); return <button key={r.slug} type="button" onClick={() => set({ nearby: on ? edit.nearby.filter((s) => s !== r.slug) : [...edit.nearby, r.slug] })} className={`rounded-full border px-3 py-1 text-sm ${on ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{r.suburb}</button>; })}</div>
          </Panel>
          <Panel className="p-5"><label className="flex items-center gap-3 text-base"><input type="checkbox" className="size-4 accent-primary" checked={edit.published} onChange={(e) => set({ published: e.target.checked })} />Show on website</label></Panel>
        </div>
      </div>
    </div>;
  }

  return <div>
    <PageTitle eyebrow="Website" title="Suburb pages" action={<button type="button" onClick={() => setEdit({ ...blank })} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-base text-primary-foreground"><Plus className="size-4" />New suburb</button>} />
    <p className="mb-5 text-base text-muted-foreground">Each suburb has its own page, search title, description and local business details. Use the arrows to change the order on the Areas we serve page.</p>
    <input type="search" aria-label="Search suburb pages" placeholder="Search suburb or area" value={search} onChange={e => setSearch(e.target.value)} className={`${input} mb-5 max-w-lg`} />
    {!rows ? <Panel><LoaderCircle className="size-5 animate-spin" /></Panel> : !rows.length ? <Empty text="No suburb pages yet." /> :
      <div className="space-y-3">{rows.filter(r => `${r.suburb} ${r.region}`.toLowerCase().includes(search.toLowerCase().trim())).map((r) => { const i = rows.findIndex(row => row.id === r.id); return <Panel key={r.id} className="flex flex-wrap items-center gap-4 !p-3">
        <div className="flex flex-col"><button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="grid size-8 place-items-center rounded-lg hover:bg-muted disabled:opacity-30"><ArrowUp className="size-4" /></button><button type="button" aria-label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)} className="grid size-8 place-items-center rounded-lg hover:bg-muted disabled:opacity-30"><ArrowDown className="size-4" /></button></div>
        <img src={locationImage({ heroUrl: r.hero_url, heroKey: r.hero_key }).src} alt="" className="hidden h-16 w-24 shrink-0 rounded-lg object-cover sm:block" />
        <div className="min-w-0 flex-1"><p className="truncate text-base font-medium">{r.suburb}</p><p className="truncate text-sm text-muted-foreground">{[r.region, r.postcode].filter(Boolean).join(" · ")} · {r.published ? "On website" : "Hidden"}</p></div>
        <div className="flex shrink-0 gap-1">
          {r.published && <a href={`/locations/${r.slug}`} target="_blank" rel="noreferrer" title="View page" className="grid size-9 place-items-center rounded-lg hover:bg-muted"><ExternalLink className="size-4" /></a>}
          <button type="button" title={r.published ? "Hide from website" : "Show on website"} onClick={() => togglePublished(r)} className="grid size-9 place-items-center rounded-lg hover:bg-muted">{r.published ? <Eye className="size-4" /> : <EyeOff className="size-4" />}</button>
          <button type="button" title="Edit" onClick={() => setEdit(r)} className="grid size-9 place-items-center rounded-lg hover:bg-muted"><Pencil className="size-4" /></button>
          <button type="button" title="Delete" onClick={() => remove(r)} className="grid size-9 place-items-center rounded-lg text-destructive hover:bg-muted"><Trash2 className="size-4" /></button>
        </div>
      </Panel>; })}</div>}
  </div>;
}
