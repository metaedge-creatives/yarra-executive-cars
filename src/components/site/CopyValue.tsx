import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** Small copy button for payment details such as a PayID or reference. */
export function CopyValue({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(value); }
    catch { const t = document.createElement("textarea"); t.value = value; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); }
    setDone(true); setTimeout(() => setDone(false), 1800);
  }
  return <button type="button" onClick={copy} aria-label={done ? `${label} copied` : `Copy ${label}`} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-2.5 sm:px-3 text-sm font-medium text-primary transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary">
    {done ? <Check className="size-4" /> : <Copy className="size-4" />}<span aria-live="polite" className="max-sm:sr-only">{done ? "Copied" : "Copy"}</span>
  </button>;
}
