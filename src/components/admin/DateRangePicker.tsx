import { Button } from "@/components/ui/button";
import { useState } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import {
  startOfDay, endOfDay, subDays, startOfWeek, startOfMonth, startOfYear, endOfMonth, subMonths, startOfQuarter, format, differenceInCalendarDays,
} from "date-fns";
import type { DateRange as DR } from "react-day-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";

export type DateRange = { from: Date; to: Date; label: string };

const now = () => new Date();
export const PRESETS: { label: string; get: () => [Date, Date] }[] = [
  { label: "Today", get: () => [startOfDay(now()), endOfDay(now())] },
  { label: "Yesterday", get: () => [startOfDay(subDays(now(), 1)), endOfDay(subDays(now(), 1))] },
  { label: "Last 7 days", get: () => [startOfDay(subDays(now(), 6)), endOfDay(now())] },
  { label: "Last 30 days", get: () => [startOfDay(subDays(now(), 29)), endOfDay(now())] },
  { label: "Last 90 days", get: () => [startOfDay(subDays(now(), 89)), endOfDay(now())] },
  { label: "This week", get: () => [startOfWeek(now(), { weekStartsOn: 1 }), endOfDay(now())] },
  { label: "Month to date", get: () => [startOfMonth(now()), endOfDay(now())] },
  { label: "Last month", get: () => [startOfMonth(subMonths(now(), 1)), endOfMonth(subMonths(now(), 1))] },
  { label: "Quarter to date", get: () => [startOfQuarter(now()), endOfDay(now())] },
  { label: "Year to date", get: () => [startOfYear(now()), endOfDay(now())] },
  { label: "Last 12 months", get: () => [startOfDay(subDays(now(), 364)), endOfDay(now())] },
  { label: "All time", get: () => [new Date(2020, 0, 1), endOfDay(now())] },
];

export function presetRange(label: string): DateRange {
  const p = PRESETS.find((x) => x.label === label) ?? PRESETS[3] ?? PRESETS[0];
  if (!p) throw new Error("Date preset unavailable"); const [from, to] = p.get();
  return { from, to, label: p.label };
}

/** Previous period of equal length, for comparison. */
export function previousRange(r: DateRange): DateRange {
  const days = differenceInCalendarDays(r.to, r.from) + 1;
  return { from: startOfDay(subDays(r.from, days)), to: endOfDay(subDays(r.from, 1)), label: "Previous period" };
}

export const inRange = (iso: string | null | undefined, r: DateRange) => {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  return t >= r.from.getTime() && t <= r.to.getTime();
};

export function DateRangePicker({ value, onChange }: { value: DateRange; onChange: (r: DateRange) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DR | undefined>({ from: value.from, to: value.to });
  const [label, setLabel] = useState(value.label);

  const text = value.label !== "Custom" ? value.label : `${format(value.from, "d MMM yyyy")} – ${format(value.to, "d MMM yyyy")}`;

  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (o) { setDraft({ from: value.from, to: value.to }); setLabel(value.label); } }}>
      <PopoverTrigger asChild>
        <Button variant="ghost" className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-card px-4 py-2.5 text-sm text-foreground shadow-sm transition-colors duration-500 hover:border-primary">
          <CalendarDays className="size-4 text-primary" /> {text}
          <span className="hidden text-xs text-muted-foreground/55 sm:inline">({format(value.from, "d MMM")} – {format(value.to, "d MMM")})</span>
          <ChevronDown className="size-4 text-muted-foreground/55" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="gw-ui w-auto max-w-[95vw] rounded-lg border-primary/25 bg-card p-0 text-foreground">
        <div className="flex flex-col sm:flex-row">
          <ul className="max-h-[22rem] overflow-y-auto border-b border-primary/15 p-2 sm:w-44 sm:border-b-0 sm:border-r">
            {PRESETS.map((p) => (
              <li key={p.label}>
                <Button variant="ghost" onClick={() => { const [f, t] = p.get(); setDraft({ from: f, to: t }); setLabel(p.label); }}
                  className={`w-full rounded-lg px-3 py-2 text-left text-sm transition-colors duration-300 ${label === p.label ? "bg-primary/15 font-medium text-foreground" : "text-foreground/75 hover:bg-primary/[0.07]"}`}>
                  {p.label}
                </Button>
              </li>
            ))}
          </ul>
          <div className="p-3">
            <div className="mb-2 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-primary/25 px-3 py-2">{draft?.from ? format(draft.from, "d MMM yyyy") : "Start"}</div>
              <div className="rounded-lg border border-primary/25 px-3 py-2">{draft?.to ? format(draft.to, "d MMM yyyy") : "End"}</div>
            </div>
            <Calendar mode="range" numberOfMonths={2} selected={draft} {...(draft?.from ? { defaultMonth: draft.from } : {})}
              onSelect={(r) => { setDraft(r); setLabel("Custom"); }} disabled={{ after: new Date() }} className="pointer-events-auto" />
            <div className="mt-2 flex justify-end gap-2 border-t border-primary/15 pt-3">
              <Button variant="ghost" onClick={() => setOpen(false)} className="rounded-full px-4 py-2 text-sm text-foreground/70 hover:text-foreground">Cancel</Button>
              <Button variant="ghost" disabled={!draft?.from} onClick={() => {
                if (!draft?.from) return;
                onChange({ from: startOfDay(draft.from), to: endOfDay(draft.to ?? draft.from), label });
                setOpen(false);
              }} className="btn-gold !py-2 disabled:opacity-50">Apply</Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
