import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Info, HelpCircle, PenLine, X } from "lucide-react";

/** Branded replacements for the browser's alert / confirm / prompt boxes. Mount <AppDialogHost /> once. */
type Req =
  | { kind: "alert"; message: string; title?: string; resolve: () => void }
  | { kind: "confirm"; message: string; title?: string; danger: boolean; ok: string; resolve: (v: boolean) => void }
  | { kind: "prompt"; message: string; title?: string; value: string; resolve: (v: string | null) => void };

let push: ((r: Req) => void) | null = null;
const queue: Req[] = [];
const send = (r: Req) => (push ? push(r) : queue.push(r));
const isDanger = (m: string) => /delete|remove|permanent|cancel|discard|disconnect|clear/i.test(m);

export function appAlert(message: string, title?: string) {
  return new Promise<void>((resolve) => send({ kind: "alert", message: String(message), title, resolve } as Req));
}
export function appConfirm(message: string, opts: { title?: string; ok?: string; danger?: boolean } = {}) {
  const danger = opts.danger ?? isDanger(message);
  return new Promise<boolean>((resolve) => send({ kind: "confirm", message: String(message), title: opts.title, danger, ok: opts.ok ?? (danger ? "Yes, continue" : "Confirm"), resolve } as Req));
}
export function appPrompt(message: string, value = "") {
  return new Promise<string | null>((resolve) => send({ kind: "prompt", message: String(message), value: value ?? "", resolve } as Req));
}

export function AppDialogHost() {
  const [items, setItems] = useState<Req[]>([]);
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    push = (r) => setItems((x) => [...x, r]);
    if (queue.length) setItems((x) => [...x, ...queue.splice(0)]);
    return () => { push = null; };
  }, []);
  const cur = items[0];
  useEffect(() => {
    if (cur?.kind === "prompt") { setText(cur.value); setTimeout(() => inputRef.current?.select(), 30); }
  }, [cur]);
  if (!cur) return null;

  const close = (v?: boolean | string | null) => {
    if (cur.kind === "alert") cur.resolve();
    else if (cur.kind === "confirm") cur.resolve(!!v);
    else cur.resolve(typeof v === "string" ? v : null);
    setItems((x) => x.slice(1));
  };
  const cancel = () => close(cur.kind === "prompt" ? null : false);
  const danger = cur.kind === "confirm" && cur.danger;
  const Icon = cur.kind === "alert" ? Info : cur.kind === "prompt" ? PenLine : danger ? AlertTriangle : HelpCircle;
  const title = cur.title ?? (cur.kind === "alert" ? "Please note" : cur.kind === "prompt" ? cur.message : danger ? "Are you sure?" : "Please confirm");

  return (
    <div className="admin-portal fixed inset-0 z-[200] grid place-items-center bg-foreground/45 p-4 backdrop-blur-sm animate-in fade-in duration-300" onMouseDown={cancel}
      onKeyDown={(e) => { if (e.key === "Escape") cancel(); }}>
      <div role="dialog" aria-modal="true" onMouseDown={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-lg border border-primary/30 bg-card shadow-2xl animate-in zoom-in-95 fade-in duration-300">
        <div className="h-1.5 w-full bg-primary text-primary-foreground" />
        <Button variant="ghost" onClick={cancel} aria-label="Close" className="absolute right-4 top-5 text-muted-foreground/60 transition-colors duration-500 hover:bg-primary/10 hover:text-primary"><X className="size-5" /></Button>
        <form className="p-7" onSubmit={(e) => { e.preventDefault(); close(cur.kind === "prompt" ? text : true); }}>
          <div className="flex items-start gap-4">
            <span className={`grid size-12 shrink-0 place-items-center rounded-lg ${danger ? "bg-destructive/10 text-destructive" : "bg-primary/15 text-primary"}`}><Icon className="size-6" /></span>
            <div className="min-w-0 flex-1 pr-6">
              <p className="font-display text-[0.62rem] uppercase tracking-[0.28em] text-primary">Yarra</p>
              <h2 className="mt-1 font-display text-xl text-foreground">{title}</h2>
              {cur.kind !== "prompt" && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{cur.message}</p>}
            </div>
          </div>
          {cur.kind === "prompt" && (
            <input ref={inputRef} autoFocus value={text} onChange={(e) => setText(e.target.value)}
              className="mt-5 w-full rounded-lg border border-primary/30 bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors duration-500 focus:border-primary" />
          )}
          <div className="mt-7 flex justify-end gap-2">
            {cur.kind !== "alert" && <Button variant="ghost" type="button" onClick={cancel} className="rounded-full border border-primary/30 px-5 py-2.5 text-xs uppercase tracking-widest text-muted-foreground transition-all duration-500 hover:border-primary hover:text-foreground">Cancel</Button>}
            <Button variant="ghost" type="submit" autoFocus={cur.kind !== "prompt"}
              className={`rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-widest transition-all duration-500 hover:opacity-90 ${danger ? "bg-destructive text-destructive-foreground" : "bg-primary text-primary-foreground text-foreground shadow-gold"}`}>
              {cur.kind === "alert" ? "OK" : cur.kind === "prompt" ? "Save" : cur.ok}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
