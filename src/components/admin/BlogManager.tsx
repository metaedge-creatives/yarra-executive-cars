import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, ImagePlus, Pencil, Plus, Star, Trash2, ArrowLeft, LoaderCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { RichEditor } from "./RichEditor";
import { PageTitle, Panel, Empty } from "./ui";
import { fileToCompressedDataUrl } from "@/lib/image-utils";
import { appAlert, appConfirm } from "@/components/ui/app-dialog";

type Post = { id: string; slug: string; title: string; excerpt: string; category: string; cover_url: string | null; content: string; published: boolean; featured: boolean; sort_order: number };
const blank: Omit<Post, "id"> = { slug: "", title: "", excerpt: "", category: "Private journeys", cover_url: null, content: "<h2>Your heading</h2><p>Start writing your story here.</p>", published: true, featured: false, sort_order: 0 };
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
const input = "h-11 w-full rounded-xl border border-border bg-background px-3 text-base outline-none focus:border-primary";

export function BlogManager() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [edit, setEdit] = useState<(Omit<Post, "id"> & { id?: string }) | null>(null);
  const [busy, setBusy] = useState(false);
  const cover = useRef<HTMLInputElement>(null);

  const load = async () => { const { data, error } = await supabase.from("blog_posts").select("id,slug,title,excerpt,category,cover_url,content,published,featured,sort_order").order("sort_order").order("created_at"); if (error) return appAlert(error.message); setPosts(data as Post[]); };
  useEffect(() => { load(); }, []);

  const move = async (i: number, d: -1 | 1) => {
    if (!posts) return; const j = i + d; if (j < 0 || j >= posts.length) return;
    const next = [...posts]; const a = next[i]!, b = next[j]!; next[i] = b; next[j] = a; setPosts(next);
    const results = await Promise.all(next.map((p, k) => p.sort_order === k ? null : supabase.from("blog_posts").update({ sort_order: k }).eq("id", p.id)));
    const failed = results.find((r) => r?.error); if (failed?.error) appAlert(failed.error.message);
    load();
  };
  const toggle = async (p: Post, field: "published" | "featured") => {
    if (field === "featured" && !p.featured) await supabase.from("blog_posts").update({ featured: false }).neq("id", p.id);
    const { error } = await supabase.from("blog_posts").update(field === "published" ? { published: !p.published } : { featured: !p.featured }).eq("id", p.id); if (error) appAlert(error.message); load();
  };
  const remove = async (p: Post) => { if (!(await appConfirm(`Delete "${p.title}"? This cannot be undone.`))) return; const { error } = await supabase.from("blog_posts").delete().eq("id", p.id); if (error) appAlert(error.message); load(); };
  const save = async () => {
    if (!edit) return; const slug = slugify(edit.slug || edit.title);
    if (!edit.title.trim() || !slug) return appAlert("Please add a title.");
    setBusy(true);
    const row = { slug, title: edit.title.trim(), excerpt: edit.excerpt.trim(), category: edit.category.trim() || "Private journeys", cover_url: edit.cover_url, content: edit.content, published: edit.published, published_at: edit.published ? new Date().toISOString() : null };
    const { error } = edit.id ? await supabase.from("blog_posts").update(row).eq("id", edit.id) : await supabase.from("blog_posts").insert({ ...row, sort_order: -1 });
    setBusy(false);
    if (error) return appAlert(error.message.includes("slug") ? "Another story already uses this web address. Change the slug." : error.message);
    setEdit(null); load();
  };

  if (edit) return <div>
    <button type="button" onClick={() => setEdit(null)} className="mb-5 inline-flex items-center gap-2 text-base text-primary"><ArrowLeft className="size-4" />All blogs</button>
    <PageTitle eyebrow="Blogs" title={edit.id ? "Edit story" : "New story"} action={<button type="button" disabled={busy} onClick={save} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-base text-primary-foreground disabled:opacity-60">{busy && <LoaderCircle className="size-4 animate-spin" />}Save story</button>} />
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-4">
        <input className={`${input} h-14 text-2xl`} placeholder="Story title" value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value, slug: edit.id ? edit.slug : slugify(e.target.value) })} />
        <div className="admin-blog-editor"><RichEditor key={edit.id ?? "new"} initial={edit.content} onChange={(html) => setEdit((v) => v && { ...v, content: html })} /></div>
      </div>
      <Panel className="h-fit space-y-4 p-5">
        <label className="block text-sm">Web address<input className={`${input} mt-1`} value={edit.slug} onChange={(e) => setEdit({ ...edit, slug: e.target.value })} /><span className="mt-1 block text-xs text-muted-foreground">/blogs/{slugify(edit.slug || edit.title) || "..."}</span></label>
        <label className="block text-sm">Category<input className={`${input} mt-1`} value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value })} /></label>
        <label className="block text-sm">Short summary<textarea rows={3} className={`${input} mt-1 h-auto py-2`} value={edit.excerpt} onChange={(e) => setEdit({ ...edit, excerpt: e.target.value })} /></label>
        <div className="text-sm">Cover image
          <button type="button" onClick={() => cover.current?.click()} className="mt-1 grid aspect-[16/10] w-full place-items-center overflow-hidden rounded-xl border border-dashed border-border bg-muted/40">
            {edit.cover_url ? <img src={edit.cover_url} alt="" className="h-full w-full object-cover" /> : <span className="flex items-center gap-2 text-muted-foreground"><ImagePlus className="size-5" />Upload image</span>}
          </button>
          <input ref={cover} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) setEdit({ ...edit, cover_url: await fileToCompressedDataUrl(f, 1600, 0.8) }); }} />
        </div>
        <label className="flex items-center gap-3 text-base"><input type="checkbox" className="size-4 accent-primary" checked={edit.published} onChange={(e) => setEdit({ ...edit, published: e.target.checked })} />Show on website</label>
      </Panel>
    </div>
  </div>;

  return <div>
    <PageTitle eyebrow="Website" title="Blogs" action={<button type="button" onClick={() => setEdit({ ...blank })} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-base text-primary-foreground"><Plus className="size-4" />New blog</button>} />
    <p className="mb-5 text-base text-muted-foreground">Use the arrows to change the order of cards on the Blogs page. The star marks the editor's selection.</p>
    {!posts ? <Panel><LoaderCircle className="size-5 animate-spin" /></Panel> : !posts.length ? <Empty text="No stories yet." /> :
      <div className="space-y-3">{posts.map((p, i) => <Panel key={p.id} className="flex items-center gap-4 !p-3">
        <div className="flex flex-col"><button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="grid size-8 place-items-center rounded-lg hover:bg-muted disabled:opacity-30"><ArrowUp className="size-4" /></button><button type="button" aria-label="Move down" disabled={i === posts.length - 1} onClick={() => move(i, 1)} className="grid size-8 place-items-center rounded-lg hover:bg-muted disabled:opacity-30"><ArrowDown className="size-4" /></button></div>
        <img src={p.cover_url || "/blog/corporate-southbank-grounded-branded.jpg"} alt="" className="h-16 w-24 shrink-0 rounded-lg object-cover" />
        <div className="min-w-0 flex-1"><p className="truncate text-base font-medium">{p.title}</p><p className="truncate text-sm text-muted-foreground">{p.category} · {p.published ? "On website" : "Hidden"}</p></div>
        <div className="flex shrink-0 gap-1">
          <button type="button" title="Editor's selection" onClick={() => toggle(p, "featured")} className={`grid size-9 place-items-center rounded-lg hover:bg-muted ${p.featured ? "text-primary" : "text-muted-foreground"}`}><Star className={`size-4 ${p.featured ? "fill-current" : ""}`} /></button>
          <button type="button" title={p.published ? "Hide from website" : "Show on website"} onClick={() => toggle(p, "published")} className="grid size-9 place-items-center rounded-lg hover:bg-muted">{p.published ? <Eye className="size-4" /> : <EyeOff className="size-4" />}</button>
          <button type="button" title="Edit" onClick={() => setEdit(p)} className="grid size-9 place-items-center rounded-lg hover:bg-muted"><Pencil className="size-4" /></button>
          <button type="button" title="Delete" onClick={() => remove(p)} className="grid size-9 place-items-center rounded-lg text-destructive hover:bg-muted"><Trash2 className="size-4" /></button>
        </div>
      </Panel>)}</div>}
  </div>;
}
