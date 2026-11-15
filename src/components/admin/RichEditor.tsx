import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import Highlight from "@tiptap/extension-highlight";
import { TableKit } from "@tiptap/extension-table";
import { TextStyle, Color, FontSize } from "@tiptap/extension-text-style";
import { useRef, useState } from "react";
import {
  Bold, Italic, Underline, Strikethrough, List, ListOrdered, Quote, Minus, Image as ImageIcon, Link2, AlignLeft, AlignCenter, AlignRight, Undo2, Redo2, Pilcrow, Heading1, Heading2, Heading3, Heading4, Heading5, Heading6, RemoveFormatting, Highlighter, Table as TableIcon, LayoutTemplate, Code, AlignJustify,
} from "lucide-react";
import { fileToCompressedDataUrl } from "@/lib/image-utils";
import { appAlert, appConfirm, appPrompt } from "@/components/ui/app-dialog";

const SIZES = ["12px", "14px", "16px", "18px", "20px", "22px", "24px", "28px", "32px", "36px", "42px", "48px", "56px", "64px", "72px"];
const COLORS = ["#1a1a1a", "#c9a227", "#e6c65c", "#6b6b6b", "#8a1c1c", "#1d4e89", "#2f6b3a"];

const BLOCKS = [
  { label: "Heading + text", hint: "Title with a paragraph", html: "<h2>Your heading</h2><p>Write your text here.</p>" },
  { label: "Button link", hint: "Call-to-action link", html: '<p style="text-align: center"><a href="https://goldwingexecutivecars.com.au/booking"><strong>Book your chauffeur →</strong></a></p>' },
  { label: "Highlight box", hint: "Important note in a quote", html: "<blockquote><p><strong>Please note:</strong> write the important message here.</p></blockquote>" },
  { label: "Trip details table", hint: "Pickup, drop-off, date, fare", html: "<table><tbody><tr><th><p>Pickup</p></th><td><p>{{pickup}}</p></td></tr><tr><th><p>Drop-off</p></th><td><p>{{dropoff}}</p></td></tr><tr><th><p>Date</p></th><td><p>{{date}}</p></td></tr><tr><th><p>Fare</p></th><td><p>{{fare}}</p></td></tr></tbody></table>" },
  { label: "Checklist", hint: "Bulleted list", html: "<ul><li><p>First point</p></li><li><p>Second point</p></li><li><p>Third point</p></li></ul>" },
  { label: "Steps", hint: "Numbered list", html: "<ol><li><p>Step one</p></li><li><p>Step two</p></li><li><p>Step three</p></li></ol>" },
  { label: "Divider", hint: "Horizontal line", html: "<hr>" },
  { label: "Spacer", hint: "Empty space", html: "<p></p><p></p>" },
  { label: "Signature", hint: "Goldwing sign-off", html: "<p>Warm regards,<br><strong>Goldwing Executive Cars</strong><br>+61 1300 GOLDWING (465 394) · +61 412 312 219<br>info@goldwingexecutivecars.com.au</p>" },
];

function Btn({ on, active, title, children }: { on: () => void; active?: boolean; title: string; children: React.ReactNode }) {
  return (
    <button type="button" title={title} aria-label={title} onMouseDown={(e) => e.preventDefault()} onClick={on}
      className={`grid size-9 place-items-center rounded-lg transition-colors duration-300 ${active ? "bg-gold-gradient text-onyx" : "text-onyx/70 hover:bg-gold/15 hover:text-onyx"}`}>
      {children}
    </button>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const file = useRef<HTMLInputElement>(null);
  const c = () => editor.chain().focus();
  const [blocks, setBlocks] = useState(false);
  const sep = <span className="mx-1 h-6 w-px bg-gold/20" />;

  async function addImage(f: File | undefined) {
    if (!f) return;
    try {
      const src = await fileToCompressedDataUrl(f);
      c().setImage({ src, alt: f.name.replace(/\.[^.]+$/, "") }).run();
    } catch (e) {
      void appAlert((e as Error).message);
    }
  }
  async function setLink(): Promise<void> {
    const prev = editor.getAttributes("link")["href"] as string | undefined;
    const url = (await appPrompt("Link URL (leave empty to remove)", prev ?? "https://"));
    if (url === null) return;
    if (!url) { c().unsetLink().run(); return; }
    if (!/^(https?:\/\/|mailto:|tel:|\/)/.test(url)) return void appAlert("Links must start with https://, mailto:, tel: or /");
    c().extendMarkRange("link").setLink({ href: url }).run();
  }

  return (
    <div className="sticky top-[65px] z-10 flex flex-wrap items-center gap-1 rounded-t-3xl border-b border-gold/15 bg-[#fbf7ee]/95 p-3 backdrop-blur-xl">
      <Btn title="Paragraph" on={() => c().setParagraph().run()} active={editor.isActive("paragraph")}><Pilcrow className="size-4" /></Btn>
      <Btn title="Heading 1" on={() => c().toggleHeading({ level: 1 }).run()} active={editor.isActive("heading", { level: 1 })}><Heading1 className="size-4" /></Btn>
      <Btn title="Heading 2" on={() => c().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })}><Heading2 className="size-4" /></Btn>
      <Btn title="Heading 3" on={() => c().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })}><Heading3 className="size-4" /></Btn>
      <Btn title="Heading 4" on={() => c().toggleHeading({ level: 4 }).run()} active={editor.isActive("heading", { level: 4 })}><Heading4 className="size-4" /></Btn>
      <Btn title="Heading 5" on={() => c().toggleHeading({ level: 5 }).run()} active={editor.isActive("heading", { level: 5 })}><Heading5 className="size-4" /></Btn>
      <Btn title="Heading 6" on={() => c().toggleHeading({ level: 6 }).run()} active={editor.isActive("heading", { level: 6 })}><Heading6 className="size-4" /></Btn>
      {sep}
      <select title="Text size" onChange={(e) => { const v = e.target.value; if (v) c().setFontSize(v).run(); else c().unsetFontSize().run(); }}
        value={(editor.getAttributes("textStyle")["fontSize"] as string) ?? ""} className="h-9 rounded-lg border border-gold/20 bg-white px-2 text-xs text-onyx outline-none">
        <option value="">Size</option>
        {SIZES.map((s) => <option key={s} value={s}>{s.replace("px", "")}</option>)}
      </select>
      <div className="flex items-center gap-1 px-1">
        {COLORS.map((col) => (
          <button key={col} type="button" title={`Colour ${col}`} onMouseDown={(e) => e.preventDefault()} onClick={() => c().setColor(col).run()}
            className="size-5 rounded-full border border-champagne/30 transition-transform duration-300 hover:scale-125" style={{ background: col }} />
        ))}
      </div>
      {sep}
      <Btn title="Bold" on={() => c().toggleBold().run()} active={editor.isActive("bold")}><Bold className="size-4" /></Btn>
      <Btn title="Italic" on={() => c().toggleItalic().run()} active={editor.isActive("italic")}><Italic className="size-4" /></Btn>
      <Btn title="Underline" on={() => c().toggleUnderline().run()} active={editor.isActive("underline")}><Underline className="size-4" /></Btn>
      <Btn title="Strikethrough" on={() => c().toggleStrike().run()} active={editor.isActive("strike")}><Strikethrough className="size-4" /></Btn>
      {sep}
      <Btn title="Bullet list" on={() => c().toggleBulletList().run()} active={editor.isActive("bulletList")}><List className="size-4" /></Btn>
      <Btn title="Numbered list" on={() => c().toggleOrderedList().run()} active={editor.isActive("orderedList")}><ListOrdered className="size-4" /></Btn>
      <Btn title="Quote" on={() => c().toggleBlockquote().run()} active={editor.isActive("blockquote")}><Quote className="size-4" /></Btn>
      <Btn title="Divider" on={() => c().setHorizontalRule().run()}><Minus className="size-4" /></Btn>
      {sep}
      <Btn title="Align left" on={() => c().setTextAlign("left").run()} active={editor.isActive({ textAlign: "left" })}><AlignLeft className="size-4" /></Btn>
      <Btn title="Align centre" on={() => c().setTextAlign("center").run()} active={editor.isActive({ textAlign: "center" })}><AlignCenter className="size-4" /></Btn>
      <Btn title="Align right" on={() => c().setTextAlign("right").run()} active={editor.isActive({ textAlign: "right" })}><AlignRight className="size-4" /></Btn>
      {sep}
      <Btn title="Highlight" on={() => c().toggleHighlight({ color: "#f6e7b0" }).run()} active={editor.isActive("highlight")}><Highlighter className="size-4" /></Btn>
      <Btn title="Justify" on={() => c().setTextAlign("justify").run()} active={editor.isActive({ textAlign: "justify" })}><AlignJustify className="size-4" /></Btn>
      <Btn title="Code block" on={() => c().toggleCodeBlock().run()} active={editor.isActive("codeBlock")}><Code className="size-4" /></Btn>
      <Btn title="Insert table" on={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><TableIcon className="size-4" /></Btn>
      {editor.isActive("table") && (
        <span className="flex gap-1 text-[0.65rem]">
          {([["+ Row", () => c().addRowAfter().run()], ["+ Col", () => c().addColumnAfter().run()], ["− Row", () => c().deleteRow().run()], ["− Col", () => c().deleteColumn().run()], ["Del table", () => c().deleteTable().run()]] as const).map(([l, f]) => (
            <button key={l} type="button" onMouseDown={(e) => e.preventDefault()} onClick={f} className="rounded-md border border-gold/30 px-2 py-1 text-onyx/75 hover:bg-gold/15">{l}</button>
          ))}
        </span>
      )}
      <div className="relative">
        <Btn title="Add block" on={() => setBlocks((b) => !b)} active={blocks}><LayoutTemplate className="size-4" /></Btn>
        {blocks && (
          <div className="absolute left-0 top-11 z-20 w-60 rounded-2xl border border-gold/25 bg-white p-2 shadow-xl">
            {BLOCKS.map((b) => (
              <button key={b.label} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { c().insertContent(b.html).run(); setBlocks(false); }}
                className="block w-full rounded-lg px-3 py-2 text-left text-sm text-onyx transition-colors duration-500 hover:bg-gold/10">
                <span className="font-medium">{b.label}</span><span className="block text-[0.7rem] text-onyx/50">{b.hint}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <Btn title="Link" on={setLink} active={editor.isActive("link")}><Link2 className="size-4" /></Btn>
      <Btn title="Upload image" on={() => file.current?.click()}><ImageIcon className="size-4" /></Btn>
      <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { addImage(e.target.files?.[0]); e.target.value = ""; }} />
      <Btn title="Clear formatting" on={() => c().unsetAllMarks().clearNodes().run()}><RemoveFormatting className="size-4" /></Btn>
      {sep}
      <Btn title="Undo" on={() => c().undo().run()}><Undo2 className="size-4" /></Btn>
      <Btn title="Redo" on={() => c().redo().run()}><Redo2 className="size-4" /></Btn>
    </div>
  );
}

export function RichEditor({ initial, onChange }: { initial: string; onChange: (html: string) => void }) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      Image,
      TextStyle,
      Color,
      FontSize,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Highlight.configure({ multicolor: true }),
      TableKit.configure({ table: { resizable: false } }),
      Placeholder.configure({ placeholder: "Start writing your article…" }),
    ],
    content: initial,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  if (!editor) return <div className="h-[480px] rounded-3xl border border-gold/20 bg-white" />;
  return (
    <div className="rich-editor rounded-3xl border border-gold/20">
      <Toolbar editor={editor} />
      <div className="blog-content px-5 py-5 sm:px-8">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
