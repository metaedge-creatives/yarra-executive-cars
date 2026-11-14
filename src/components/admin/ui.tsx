import type { ReactNode } from "react";

export function PageTitle({ eyebrow, title, action }: { eyebrow: string; title: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
        <h1 className="mt-2 font-display text-3xl text-foreground sm:text-4xl">{title}</h1>
      </div>
      {action}
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`admin-glass rounded-3xl ${className}`}>{children}</div>;
}

export function Empty({ text }: { text: string }) {
  return <p className="px-6 py-12 text-center text-base text-muted-foreground">{text}</p>;
}

export const STATUS_STYLES: Record<string, string> = {
  new: "bg-primary/20 text-primary border-primary/40",
  confirmed: "bg-muted/10 text-foreground border-border/30",
  completed: "bg-muted/10 text-muted-foreground/70 border-border/20",
  cancelled: "bg-destructive/15 text-destructive border-destructive/40",
};

export function fmtDate(iso: string) {
  return new Date(iso).toLocaleString("en-AU", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}
