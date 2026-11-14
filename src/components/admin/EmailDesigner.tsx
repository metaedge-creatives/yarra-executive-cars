import { useMemo, useState } from "react";
import {
  Monitor, Smartphone, LayoutTemplate, Heading1, Type, MousePointerClick, Image as ImageIcon, Table2, List, Quote, Minus, MoveVertical,
  PanelBottom, ChevronUp, ChevronDown, Copy, Trash2, Plus, X, GripVertical, Columns3, PanelLeft, Share2, PlayCircle, Ticket, MessageSquareQuote,
  CarFront, SquareStack, Code2, Undo2, Redo2,
} from "lucide-react";
import { Panel } from "@/components/admin/ui";
import { RichEditor } from "@/components/admin/RichEditor";
import { fileToCompressedDataUrl } from "@/lib/image-utils";
import { renderBlocks, newBlock, newCol, BLOCK_LABELS, FONTS, SAMPLE_DATA, uid, type Block, type BlockType, type EmailDesign, type EmailStyle } from "@/lib/email-design";

const ELEMENTS: { type: BlockType; icon: typeof Type }[] = [
  { type: "header", icon: LayoutTemplate }, { type: "heading", icon: Heading1 }, { type: "text", icon: Type },
  { type: "button", icon: MousePointerClick }, { type: "buttons", icon: SquareStack }, { type: "image", icon: ImageIcon },
  { type: "imageText", icon: PanelLeft }, { type: "columns", icon: Columns3 }, { type: "card", icon: CarFront },
  { type: "coupon", icon: Ticket }, { type: "testimonial", icon: MessageSquareQuote }, { type: "video", icon: PlayCircle },
  { type: "details", icon: Table2 }, { type: "list", icon: List }, { type: "note", icon: Quote }, { type: "social", icon: Share2 },
  { type: "divider", icon: Minus }, { type: "spacer", icon: MoveVertical }, { type: "html", icon: Code2 }, { type: "footer", icon: PanelBottom },
];

export const inputCls = "w-full rounded-xl border border-primary/25 bg-card px-3 py-2.5 text-sm text-foreground outline-none transition-colors duration-500 focus:border-primary";
export const lblCls = "mb-1.5 block text-xs font-medium text-muted-foreground/70";
const input = inputCls, lbl = lblCls;

export function EmailDesigner({ design, setDesign, sample, subject }: { design: EmailDesign; setDesign: (d: EmailDesign) => void; sample: Record<string, string>; subject?: string }) {
  const [sel, setSel] = useState<string | null>(null);
  const [mode, setMode] = useState<"design" | "preview">("design");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [past, setPast] = useState<EmailDesign[]>([]);
  const [future, setFuture] = useState<EmailDesign[]>([]);
  const html = useMemo(() => renderBlocks(design, sample), [design, sample]);

  const commit = (d: EmailDesign) => { setPast((p) => [...p.slice(-40), design]); setFuture([]); setDesign(d); };
  const undo = () => { const p = past.at(-1); if (!p) return; setPast(past.slice(0, -1)); setFuture([design, ...future]); setDesign(p); };
  const redo = () => { const n = future[0]; if (!n) return; setFuture(future.slice(1)); setPast([...past, design]); setDesign(n); };

  const blocks = design.blocks;
  const setBlocks = (b: Block[]) => commit({ ...design, blocks: b });
  const update = (bid: string, patch: Partial<Block>) => setBlocks(blocks.map((b) => (b.id === bid ? ({ ...b, ...patch } as Block) : b)));
  const setStyle = (patch: Partial<EmailStyle>) => commit({ ...design, style: { ...design.style, ...patch } });
  const insertAt = (type: BlockType, at: number) => { const b = newBlock(type); const n = [...blocks]; n.splice(at, 0, b); setBlocks(n); setSel(b.id); };
  const move = (i: number, dir: -1 | 1) => { const j = i + dir; if (j < 0 || j >= blocks.length) return; const n = [...blocks]; [n[i], n[j]] = [n[j]!, n[i]!]; setBlocks(n); };
  const selected = blocks.find((b) => b.id === sel) ?? null;

  function onDrop(e: React.DragEvent, at: number) {
    e.preventDefault(); setDragOver(null);
    const type = e.dataTransfer.getData("new-block") as BlockType;
    const from = e.dataTransfer.getData("move-block");
    if (type) return insertAt(type, at);
    if (from) {
      const i = blocks.findIndex((b) => b.id === from); if (i < 0) return;
      const n = [...blocks]; const [b] = n.splice(i, 1); n.splice(at > i ? at - 1 : at, 0, b!); setBlocks(n);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[200px_minmax(0,1fr)_280px]">
      <Panel className="h-fit p-5 xl:sticky xl:top-24">
        <p className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground/60">Elements</p>
        <p className="mt-1 text-xs text-muted-foreground/50">Drag onto the email, or click to add at the end.</p>
        <div className="mt-4 grid max-h-[65vh] grid-cols-2 gap-2 overflow-y-auto admin-scroll pr-1">
          {ELEMENTS.map((el) => (
            <button key={el.type} draggable onDragStart={(e) => e.dataTransfer.setData("new-block", el.type)} onClick={() => insertAt(el.type, blocks.length)}
              className="flex cursor-grab flex-col items-center gap-1.5 rounded-2xl border border-primary/20 bg-card px-2 py-3 text-center text-[0.68rem] text-foreground/80 transition-all duration-500 hover:-translate-y-0.5 hover:border-primary hover:shadow-md">
              <el.icon className="size-4 text-primary" />{BLOCK_LABELS[el.type]}
            </button>
          ))}
        </div>
      </Panel>

      <Panel className="overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-primary/15 p-3">
          <div className="inline-flex rounded-xl bg-primary/[0.08] p-1">
            {(["design", "preview"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)} className={`rounded-lg px-4 py-1.5 text-sm capitalize transition-all duration-500 ${mode === m ? "bg-card text-foreground shadow-sm" : "text-muted-foreground/60"}`}>{m}</button>
            ))}
          </div>
          <div className="flex gap-1">
            <button onClick={undo} disabled={!past.length} title="Undo" className="grid size-9 place-items-center rounded-full text-muted-foreground/60 hover:bg-primary/10 disabled:opacity-30"><Undo2 className="size-4" /></button>
            <button onClick={redo} disabled={!future.length} title="Redo" className="grid size-9 place-items-center rounded-full text-muted-foreground/60 hover:bg-primary/10 disabled:opacity-30"><Redo2 className="size-4" /></button>
            {([["desktop", Monitor], ["mobile", Smartphone]] as const).map(([d, I]) => (
              <button key={d} onClick={() => setDevice(d)} title={d} className={`grid size-9 place-items-center rounded-full transition-all duration-500 ${device === d ? "bg-primary text-primary-foreground text-foreground" : "text-muted-foreground/60 hover:bg-primary/10"}`}><I className="size-4" /></button>
            ))}
          </div>
        </div>
        <div className="max-h-[80vh] overflow-y-auto p-5" style={{ background: design.style.pageBg }}>
          {subject !== undefined && <div className="mb-3 rounded-xl border border-primary/20 bg-card px-4 py-2.5 text-sm text-foreground/60">Subject: <strong className="text-foreground">{subject.replace(/\{\{(\w+)\}\}/g, (m, k) => sample[k] ?? m)}</strong></div>}
          {mode === "preview" ? (
            <iframe title="Preview" srcDoc={html} className={`mx-auto block h-[900px] rounded-xl border-0 bg-card transition-all duration-500 ${device === "mobile" ? "w-[375px]" : "w-full"}`} />
          ) : (
            <div className={`mx-auto transition-all duration-500 ${device === "mobile" ? "max-w-[375px]" : "max-w-[600px]"}`}>
              {blocks.map((b, i) => (
                <div key={b.id}>
                  <DropZone active={dragOver === i} onOver={() => setDragOver(i)} onLeave={() => setDragOver(null)} onDrop={(e) => onDrop(e, i)} />
                  <div draggable onDragStart={(e) => e.dataTransfer.setData("move-block", b.id)} onClick={() => setSel(b.id)}
                    className={`group relative cursor-pointer transition-all duration-300 ${sel === b.id ? "outline outline-2 outline-gold" : "hover:outline hover:outline-1 hover:outline-gold/50"}`}>
                    <iframe title={b.type} srcDoc={renderBlocks({ ...design, preheader: "", blocks: [b] }, sample).replace("padding:32px 12px", "padding:0").replace('<tr><td style="height:16px"></td></tr>', "")}
                      className="pointer-events-none block w-full border-0" onLoad={(e) => { const f = e.currentTarget; const h = f.contentDocument?.body.scrollHeight; if (h) f.style.height = h + "px"; }} />
                    {sel === b.id && (
                      <div className="absolute -right-2 top-2 flex flex-col gap-1 rounded-xl border border-primary/30 bg-card p-1 shadow-lg">
                        <span className="grid size-7 cursor-grab place-items-center text-foreground/40"><GripVertical className="size-4" /></span>
                        <IconBtn t="Move up" on={() => move(i, -1)}><ChevronUp className="size-4" /></IconBtn>
                        <IconBtn t="Move down" on={() => move(i, 1)}><ChevronDown className="size-4" /></IconBtn>
                        <IconBtn t="Duplicate" on={() => { const n = [...blocks]; n.splice(i + 1, 0, { ...structuredClone(b), id: uid() }); setBlocks(n); }}><Copy className="size-4" /></IconBtn>
                        <IconBtn t="Delete" on={() => { setBlocks(blocks.filter((x) => x.id !== b.id)); setSel(null); }}><Trash2 className="size-4 text-destructive" /></IconBtn>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <DropZone active={dragOver === blocks.length} onOver={() => setDragOver(blocks.length)} onLeave={() => setDragOver(null)} onDrop={(e) => onDrop(e, blocks.length)} tall={blocks.length === 0} />
            </div>
          )}
        </div>
      </Panel>

      <Panel className="h-fit max-h-[90vh] overflow-y-auto p-5 admin-scroll xl:sticky xl:top-24">
        {selected ? (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <p className="font-display text-base text-foreground">{BLOCK_LABELS[selected.type]}</p>
              <button onClick={() => setSel(null)} className="text-muted-foreground/50 hover:text-foreground" aria-label="Close"><X className="size-4" /></button>
            </div>
            <BlockSettings b={selected} update={(p) => update(selected.id, p)} />
          </div>
        ) : (
          <StylePanel s={design.style} set={setStyle} />
        )}
      </Panel>
    </div>
  );
}

function IconBtn({ t, on, children }: { t: string; on: () => void; children: React.ReactNode }) {
  return <button type="button" title={t} aria-label={t} onClick={(e) => { e.stopPropagation(); on(); }} className="grid size-7 place-items-center rounded-lg text-foreground/70 hover:bg-primary/15">{children}</button>;
}

function DropZone({ active, onOver, onLeave, onDrop, tall }: { active: boolean; onOver: () => void; onLeave: () => void; onDrop: (e: React.DragEvent) => void; tall?: boolean }) {
  return (
    <div onDragOver={(e) => { e.preventDefault(); onOver(); }} onDragLeave={onLeave} onDrop={onDrop}
      className={`rounded-lg transition-all duration-300 ${active ? "my-1 h-10 border-2 border-dashed border-primary bg-primary/10" : tall ? "h-32 border-2 border-dashed border-primary/30" : "h-2"}`} />
  );
}

function Color({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className={lbl}>{label}</span>
      <div className="flex gap-2">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-10 w-12 cursor-pointer rounded-lg border border-primary/25 bg-card p-1" />
        <input className={`${input} font-mono uppercase`} value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
    </label>
  );
}

function StylePanel({ s, set }: { s: EmailStyle; set: (p: Partial<EmailStyle>) => void }) {
  return (
    <div className="space-y-4">
      <p className="font-display text-base text-foreground">Email style</p>
      <p className="text-xs text-muted-foreground/50">Click any part of the email to edit it. These settings change the whole email.</p>
      <Color label="Page background" value={s.pageBg} onChange={(v) => set({ pageBg: v })} />
      <Color label="Content background" value={s.contentBg} onChange={(v) => set({ contentBg: v })} />
      <Color label="Brand colour (gold)" value={s.brand} onChange={(v) => set({ brand: v })} />
      <Color label="Brand dark" value={s.brandDark} onChange={(v) => set({ brandDark: v })} />
      <Color label="Heading text" value={s.heading} onChange={(v) => set({ heading: v })} />
      <Color label="Body text" value={s.text} onChange={(v) => set({ text: v })} />
      <label className="block"><span className={lbl}>Heading font</span>
        <select className={input} value={s.headingFont} onChange={(e) => set({ headingFont: e.target.value })}>{FONTS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}</select>
      </label>
      <label className="block"><span className={lbl}>Body font</span>
        <select className={input} value={s.font} onChange={(e) => set({ font: e.target.value })}>{FONTS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}</select>
      </label>
      <label className="block"><span className={lbl}>Corner roundness: {s.radius}px</span>
        <input type="range" min={0} max={32} value={s.radius} onChange={(e) => set({ radius: Number(e.target.value) })} className="w-full accent-[#306F91]" />
      </label>
    </div>
  );
}

function T({ label, value, on, area }: { label: string; value: string; on: (v: string) => void; area?: number }) {
  return <label className="block"><span className={lbl}>{label}</span>{area ? <textarea rows={area} className={input} value={value} onChange={(e) => on(e.target.value)} /> : <input className={input} value={value} onChange={(e) => on(e.target.value)} />}</label>;
}

function Img({ value, on }: { value: string; on: (v: string) => void }) {
  return (
    <div className="space-y-2">
      {value && <img src={value} alt="" className="w-full rounded-xl" />}
      <label className="btn-outline-light w-full cursor-pointer justify-center"><ImageIcon className="size-4" /> Upload image
        <input type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) on(await fileToCompressedDataUrl(f)); }} /></label>
      <input className={input} value={value.startsWith("data:") ? "" : value} placeholder="…or image link https://" onChange={(e) => on(e.target.value)} />
    </div>
  );
}

function BlockSettings({ b, update }: { b: Block; update: (p: Partial<Block>) => void }) {
  const Align = ({ v }: { v: "left" | "center" }) => (
    <label className="block"><span className={lbl}>Alignment</span>
      <select className={input} value={v} onChange={(e) => update({ align: e.target.value as "left" | "center" } as Partial<Block>)}><option value="left">Left</option><option value="center">Centre</option></select>
    </label>
  );
  const wrap = (c: React.ReactNode) => <div className="space-y-4">{c}</div>;
  switch (b.type) {
    case "header": return wrap(<><T label="Title" value={b.title} on={(v) => update({ title: v })} /><T label="Sub-title" value={b.subtitle} on={(v) => update({ subtitle: v })} /></>);
    case "heading": return wrap(<><T label="Heading" value={b.text} on={(v) => update({ text: v })} /><Align v={b.align} /></>);
    case "text": return <div className="-mx-2"><RichEditor key={b.id} initial={b.html} onChange={(html) => update({ html })} /></div>;
    case "button": return wrap(<><T label="Button text" value={b.label} on={(v) => update({ label: v })} /><T label="Link" value={b.url} on={(v) => update({ url: v })} /><Align v={b.align} /></>);
    case "image": return wrap(<><Img value={b.src} on={(v) => update({ src: v })} /><T label="Description" value={b.alt} on={(v) => update({ alt: v })} /></>);
    case "details": return (
      <div className="space-y-3">
        {b.rows.map((r, i) => (
          <div key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-start gap-2">
            <input aria-label={`Row ${i + 1} label`} className={input} value={r.label} onChange={(e) => update({ rows: b.rows.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
            <div className="min-w-0 space-y-2">
              <input aria-label={`Row ${i + 1} value`} className={input} value={r.value} onChange={(e) => update({ rows: b.rows.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} />
              <select aria-label={`Row ${i + 1} tag`} className={input} value="" onChange={(e) => { if (e.target.value) update({ rows: b.rows.map((x, j) => j === i ? { ...x, value: `{{${e.target.value}}}` } : x) }); }}>
                <option value="">Choose a tag…</option>
                {Object.keys(SAMPLE_DATA).map((tag) => <option key={tag} value={tag}>{tag.replace(/_/g, " ")} {`{{${tag}}}`}</option>)}
              </select>
            </div>
            <button onClick={() => update({ rows: b.rows.filter((_, j) => j !== i) })} className="text-destructive" aria-label="Remove row"><X className="size-4" /></button>
          </div>
        ))}
        <button onClick={() => update({ rows: [...b.rows, { label: "Label", value: "Value" }] })} className="btn-outline-light"><Plus className="size-4" /> Add row</button>
      </div>
    );
    case "list": return (
      <div className="space-y-3">
        {b.items.map((it, i) => (
          <div key={i} className="flex gap-2">
            <input className={input} value={it} onChange={(e) => update({ items: b.items.map((x, j) => (j === i ? e.target.value : x)) })} />
            <button onClick={() => update({ items: b.items.filter((_, j) => j !== i) })} className="text-destructive" aria-label="Remove item"><X className="size-4" /></button>
          </div>
        ))}
        <button onClick={() => update({ items: [...b.items, "New point"] })} className="btn-outline-light"><Plus className="size-4" /> Add item</button>
      </div>
    );
    case "note": return <T label="Note text" value={b.text} on={(v) => update({ text: v })} area={4} />;
    case "footer": return <T label="Footer text" value={b.text} on={(v) => update({ text: v })} area={5} />;
    case "spacer": return <label className="block"><span className={lbl}>Height: {b.size}px</span><input type="range" min={8} max={96} value={b.size} onChange={(e) => update({ size: Number(e.target.value) })} className="w-full accent-[#306F91]" /></label>;
    case "divider": return <p className="text-sm text-muted-foreground/60">A thin line to separate sections.</p>;
    case "columns": return (
      <div className="space-y-5">
        <div className="flex gap-2">{[2, 3].map((n) => <button key={n} onClick={() => update({ cols: n > b.cols.length ? [...b.cols, ...Array.from({ length: n - b.cols.length }, () => newCol())] : b.cols.slice(0, n) })} className={`flex-1 rounded-xl border px-3 py-2 text-sm ${b.cols.length === n ? "border-primary bg-primary/15 text-foreground" : "border-primary/25 text-muted-foreground/70"}`}>{n} columns</button>)}</div>
        {b.cols.map((c, i) => {
          const set = (p: Partial<typeof c>) => update({ cols: b.cols.map((x, j) => (j === i ? { ...x, ...p } : x)) });
          return (
            <div key={i} className="space-y-3 rounded-2xl border border-primary/15 p-3">
              <p className="text-xs font-semibold text-primary">Column {i + 1}</p>
              <Img value={c.src} on={(v) => set({ src: v })} />
              <T label="Title" value={c.title} on={(v) => set({ title: v })} />
              <T label="Text" value={c.text} on={(v) => set({ text: v })} area={3} />
              <T label="Link text (leave empty to hide)" value={c.label} on={(v) => set({ label: v })} />
              <T label="Link" value={c.url} on={(v) => set({ url: v })} />
            </div>
          );
        })}
      </div>
    );
    case "imageText": return wrap(<>
      <Img value={b.src} on={(v) => update({ src: v })} />
      <label className="block"><span className={lbl}>Image side</span><select className={input} value={b.side} onChange={(e) => update({ side: e.target.value as "left" | "right" })}><option value="left">Left</option><option value="right">Right</option></select></label>
      <T label="Title" value={b.title} on={(v) => update({ title: v })} />
      <div className="-mx-2"><RichEditor key={b.id} initial={b.html} onChange={(html) => update({ html })} /></div>
      <T label="Button text (leave empty to hide)" value={b.label} on={(v) => update({ label: v })} />
      <T label="Button link" value={b.url} on={(v) => update({ url: v })} />
    </>);
    case "social": return (
      <div className="space-y-3">
        {b.links.map((l, i) => (
          <div key={i} className="flex gap-2">
            <input className={input} value={l.name} onChange={(e) => update({ links: b.links.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
            <input className={input} value={l.url} onChange={(e) => update({ links: b.links.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })} />
            <button onClick={() => update({ links: b.links.filter((_, j) => j !== i) })} className="text-destructive" aria-label="Remove"><X className="size-4" /></button>
          </div>
        ))}
        <button onClick={() => update({ links: [...b.links, { name: "Website", url: "https://" }] })} className="btn-outline-light"><Plus className="size-4" /> Add link</button>
      </div>
    );
    case "video": return wrap(<><p className={lbl}>Thumbnail image</p><Img value={b.thumb} on={(v) => update({ thumb: v })} /><T label="Video link (YouTube, Vimeo…)" value={b.url} on={(v) => update({ url: v })} /><T label="Caption" value={b.caption} on={(v) => update({ caption: v })} /></>);
    case "coupon": return wrap(<><T label="Offer title" value={b.title} on={(v) => update({ title: v })} /><T label="Code" value={b.code} on={(v) => update({ code: v })} /><T label="Details" value={b.text} on={(v) => update({ text: v })} area={3} /></>);
    case "testimonial": return wrap(<><T label="Quote" value={b.quote} on={(v) => update({ quote: v })} area={4} /><T label="Name" value={b.author} on={(v) => update({ author: v })} /><T label="Role / company" value={b.role} on={(v) => update({ role: v })} /></>);
    case "card": return wrap(<><Img value={b.src} on={(v) => update({ src: v })} /><T label="Title" value={b.title} on={(v) => update({ title: v })} /><T label="Description" value={b.text} on={(v) => update({ text: v })} area={3} /><T label="Price" value={b.price} on={(v) => update({ price: v })} /><T label="Button text" value={b.label} on={(v) => update({ label: v })} /><T label="Button link" value={b.url} on={(v) => update({ url: v })} /></>);
    case "buttons": return wrap(<><T label="First button text" value={b.a.label} on={(v) => update({ a: { ...b.a, label: v } })} /><T label="First button link" value={b.a.url} on={(v) => update({ a: { ...b.a, url: v } })} /><T label="Second button text" value={b.b.label} on={(v) => update({ b: { ...b.b, label: v } })} /><T label="Second button link" value={b.b.url} on={(v) => update({ b: { ...b.b, url: v } })} /></>);
    case "html": return <T label="HTML code" value={b.html} on={(v) => update({ html: v })} area={10} />;
  }
}
