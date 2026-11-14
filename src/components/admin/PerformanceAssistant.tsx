import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Activity, ArrowRight, ClipboardCopy, Loader2, SearchCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { analyzeSlowPage } from "@/lib/performance-assistant.functions";
import { performanceInput, performancePages, type PerformanceInput, type PerformanceResult } from "@/lib/performance-assistant";

export function PerformanceAssistant() {
  const analyze = useServerFn(analyzeSlowPage);
  const [page, setPage] = useState<PerformanceInput["page"]>("Dashboard");
  const [environment, setEnvironment] = useState<PerformanceInput["environment"]>("Preview");
  const [seconds, setSeconds] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<PerformanceResult | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const input = performanceInput.safeParse({ page, environment, seconds: seconds === "" ? null : Number(seconds), description });
    if (!input.success) { setError(input.error.issues[0]?.message ?? "Check your report."); return; }
    setBusy(true); setError(""); setResult(null); setCopied(false);
    try { setResult(await analyze({ data: input.data })); }
    catch { setError("Analysis unavailable. Check your admin access and connection. Your report has been kept."); }
    finally { setBusy(false); }
  }
  async function copy() {
    if (!result?.ok) return;
    const a = result.analysis;
    try {
      await navigator.clipboard.writeText([a.summary, ...a.bottlenecks.map((b, i) => `${i + 1}. ${b.title} (${b.confidence} confidence)\nWhy: ${b.reason}\nCheck: ${b.check}\nSuggested fix: ${b.fix}`), "Next steps", ...a.nextSteps, "Missing evidence", ...a.missingEvidence].join("\n\n")); setCopied(true);
    } catch { setError("Copy is unavailable in this browser."); }
  }
  return <div className="mx-auto max-w-6xl space-y-8">
    <div className="flex items-start gap-4 border-b border-border pb-6"><span className="grid size-12 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Activity className="size-6" /></span><div><h1 className="font-display text-2xl font-semibold">Performance assistant</h1><p className="mt-2 text-base text-muted-foreground">AI assessment · Likely causes, not confirmed findings</p></div></div>
    <div className="grid gap-10 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2"><label className="space-y-2 text-base font-medium"><span>Slow page</span><select aria-label="Slow page" className="admin-input w-full" value={page} disabled={busy} onChange={(e) => { const parsed = performanceInput.shape.page.safeParse(e.target.value); if (parsed.success) setPage(parsed.data); }}>{performancePages.map((p) => <option key={p}>{p}</option>)}</select></label><label className="space-y-2 text-base font-medium"><span>Where it happens</span><select aria-label="Where it happens" className="admin-input w-full" value={environment} disabled={busy} onChange={(e) => { const parsed = performanceInput.shape.environment.safeParse(e.target.value); if (parsed.success) setEnvironment(parsed.data); }}>{["Preview", "Live website", "Both", "Not sure"].map((p) => <option key={p}>{p}</option>)}</select></label></div>
        <label className="block space-y-2 text-base font-medium"><span>Wait time in seconds <span className="font-normal text-muted-foreground">(optional)</span></span><input type="number" min="0" max="300" step="0.1" className="admin-input w-full" value={seconds} onChange={(e) => setSeconds(e.target.value)} disabled={busy} placeholder="e.g. 4" /></label>
        <label className="block space-y-2 text-base font-medium"><span>What feels slow?</span><textarea className="admin-input min-h-48 w-full resize-y text-base" minLength={20} maxLength={4000} required value={description} disabled={busy} onChange={(e) => setDescription(e.target.value)} placeholder="Reports takes about 5 seconds after I click the menu. The title appears first, then the chart. Switching back is faster." /></label>
        <div className="flex justify-between gap-3 text-sm text-muted-foreground"><span>No passwords, keys or customer details.</span><span>{description.length}/4000</span></div>
        <p className="text-sm text-muted-foreground">Submitted details are sent to AI Gateway. No customer records or logs are attached. AI usage consumes workspace credits.</p>
        <Button type="submit" disabled={busy} className="min-h-11 w-full text-base">{busy ? <Loader2 className="animate-spin motion-reduce:animate-none" /> : <SearchCheck />}{busy ? "Analyzing report..." : "Analyze slow page"}</Button>
        <div aria-live="polite">{error && <p role="alert" className="text-base text-destructive">{error}</p>}{result && !result.ok && <div role="alert" className="space-y-2 text-destructive"><p>{result.error}</p>{result.reference && <p className="break-all text-sm text-muted-foreground">Reference: {result.reference}</p>}</div>}</div>
      </form>
      <section aria-label="Performance analysis" aria-live="polite" aria-busy={busy} className="min-w-0 border-t border-border pt-6 xl:border-l xl:border-t-0 xl:pl-8 xl:pt-0">
        {result?.ok ? <div className="space-y-6 break-words"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Assessment</h2><Button variant="outline" onClick={copy}><ClipboardCopy />{copied ? "Copied" : "Copy assessment"}</Button></div><p className="leading-relaxed">{result.analysis.summary}</p><p className="text-sm text-muted-foreground">Suggestions only. No changes have been applied.</p><div className="space-y-4">{result.analysis.bottlenecks.map((b, i) => <article key={i} className="rounded-lg border border-border bg-card p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-semibold">{i + 1}. {b.title}</h3><span className="text-sm font-medium text-primary">{b.confidence} confidence</span></div><dl className="space-y-3 text-base leading-relaxed">{[["Why it may happen", b.reason], ["Check first", b.check], ["Suggested fix", b.fix]].map(([label, value]) => <div key={label}><dt className="font-semibold">{label}</dt><dd className="text-muted-foreground">{value}</dd></div>)}</dl></article>)}</div><div><h3 className="mb-3 text-lg font-semibold">Next steps</h3><ol className="space-y-3">{result.analysis.nextSteps.map((s, i) => <li key={i} className="flex gap-3"><ArrowRight className="mt-1 size-4 shrink-0 text-primary" /><span>{s}</span></li>)}</ol></div>{result.analysis.missingEvidence.length > 0 && <div className="border-t border-border pt-5"><h3 className="mb-3 text-lg font-semibold">Evidence still needed</h3><ul className="list-disc space-y-2 pl-5 text-muted-foreground">{result.analysis.missingEvidence.map((s, i) => <li key={i}>{s}</li>)}</ul></div>}</div> : <div className="flex min-h-64 flex-col items-center justify-center gap-4 text-center text-muted-foreground">{busy ? <Loader2 className="size-8 animate-spin text-primary motion-reduce:animate-none" /> : <SearchCheck className="size-10 text-primary" />}<h2 className="text-lg font-semibold text-foreground">{busy ? "Reviewing possible bottlenecks" : "No assessment yet"}</h2></div>}
      </section>
    </div>
  </div>;
}