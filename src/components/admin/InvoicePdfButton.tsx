import { useEffect, useState } from "react";
import { Download, LoaderCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Company, Invoice } from "@/lib/admin-data";
import { prepareInvoicePdf } from "@/lib/pdf";
import { deliverFile } from "@/lib/file-download";

export function InvoicePdfButton({ invoice, company, paid, disabled = false }: { invoice: Invoice; company: Company | null | undefined; paid: number; disabled?: boolean }) {
  const [result, setResult] = useState<{ key: string; blob: Blob | null; error: boolean }>();
  const [retry, setRetry] = useState(0);
  const key = JSON.stringify([invoice, company, paid]);
  useEffect(() => {
    if (disabled) return;
    let active = true;
    prepareInvoicePdf(invoice, company, paid).then(blob => { if (active) setResult({ key, blob, error: false }); }).catch(() => { if (active) setResult({ key, blob: null, error: true }); });
    return () => { active = false; };
  }, [key, retry, disabled]);
  const current = result?.key === key ? result : undefined;
  return <Button variant="ghost" disabled={disabled || (!current?.blob && !current?.error)} className="btn-outline-light" onClick={() => {
    if (current?.error) { setResult(undefined); setRetry(n => n + 1); return; }
    if (current?.blob) void deliverFile(current.blob, `${invoice.number}.pdf`).catch(() => toast.error("PDF download failed. Please try again."));
  }}>{current?.error ? <RefreshCw className="size-4" /> : current?.blob ? <Download className="size-4" /> : <LoaderCircle className="size-4 animate-spin" />}{current?.error ? "Retry PDF" : current?.blob ? "Download PDF" : "Preparing PDF"}</Button>;
}