import type { PaymentInstructions } from "@/lib/payment-instructions";
import { CopyValue } from "./CopyValue";

const COPYABLE = new Set(["PayID", "Reference", "BSB", "Account number"]);

/** PayID or bank transfer details shown to a customer after their request is saved. */
export function PaymentDetails({ payment, className = "" }: { payment: PaymentInstructions | null | undefined; className?: string }) {
  if (!payment) return null;
  return <div className={`rounded-2xl border border-border bg-primary/[0.05] p-5 text-left ${className}`}>
    <p className="text-lg font-medium text-primary">{payment.title}</p>
    <dl className="mt-3 space-y-2 text-base">{payment.rows.map(([label, value]) => <div key={label} className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)_auto] items-center gap-3"><dt className="text-muted-foreground">{label}</dt><dd className="min-w-0 break-words font-medium">{value}</dd>{COPYABLE.has(label) ? <CopyValue value={value} label={label} /> : <span />}</div>)}</dl>
    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{payment.note}</p>
  </div>;
}
