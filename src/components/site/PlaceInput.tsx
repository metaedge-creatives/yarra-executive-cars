import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { MapPin } from "lucide-react";
import { suggestPlaces } from "@/lib/fare.functions";

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & { value: string; onValueChange: (v: string) => void };

export function PlaceInput({ value, onValueChange, className, ...rest }: Props) {
  const suggest = useServerFn(suggestPlaces);
  const cache = useRef(new Map<string, string[]>());
  const [items, setItems] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const typed = useRef(false);
  const token = useRef<string>("");
  const seq = useRef(0);
  const focused = useRef(false);
  useEffect(() => {
    if (!typed.current || value.trim().length < 2) { setItems([]); return; }
    if (!token.current) token.current = crypto.randomUUID();
    const id = ++seq.current; const q = value.trim().toLowerCase(); const hit = cache.current.get(q);
    if (hit) { setItems(hit); setOpen(focused.current); setActive(-1); return; }
    const t = setTimeout(async () => {
      try { const r = await suggest({ data: { input: value, sessionToken: token.current } }); cache.current.set(q, r.suggestions); if (id === seq.current) { setItems(r.suggestions); setOpen(focused.current); setActive(-1); } } catch { /* ignore */ }
    }, 120);
    return () => clearTimeout(t);
  }, [value, suggest]);
  const pick = (s: string) => { seq.current += 1; typed.current = false; token.current = ""; onValueChange(s); setItems([]); setOpen(false); };
  return (
    <span className="relative block">
      <input {...rest} autoComplete="off" role="combobox" aria-expanded={open && items.length > 0} value={value} className={className}
        onChange={e => { typed.current = true; onValueChange(e.target.value); }}
        onBlur={() => { focused.current = false; setTimeout(() => { if (!focused.current) setOpen(false); }, 150); }} onFocus={() => { focused.current = true; if (items.length) setOpen(true); }}
        onKeyDown={e => { if (!open || !items.length) return; if (e.key === "ArrowDown") { e.preventDefault(); setActive(a => (a + 1) % items.length); } else if (e.key === "ArrowUp") { e.preventDefault(); setActive(a => (a <= 0 ? items.length - 1 : a - 1)); } else if (e.key === "Enter" && active >= 0) { e.preventDefault(); const item=items[active]; if(item) pick(item); } else if (e.key === "Escape") setOpen(false); }} />
      {open && items.length > 0 && (
        <ul role="listbox" className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-md border border-border bg-popover text-popover-foreground shadow-lg">
          {items.map((s, i) => (
            <li key={s} role="option" aria-selected={i === active} onMouseDown={e => { e.preventDefault(); pick(s); }}
              className={`flex cursor-pointer items-start gap-2 px-3 py-2.5 text-base ${i === active ? "bg-secondary text-foreground" : "hover:bg-secondary"}`}>
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-primary" /><span>{s}</span>
            </li>
          ))}
        </ul>
      )}
    </span>
  );
}
