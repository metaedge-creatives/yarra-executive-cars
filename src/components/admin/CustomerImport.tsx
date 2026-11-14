import { Button } from "@/components/ui/button";
import { useState } from "react";
import { X, Download, Upload, CheckCircle2, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const HEADERS = ["name", "email", "phone", "company", "notes"];
const SAMPLE = [
  ["John Smith", "john@example.com", "+61 412 345 678", "Acme Pty Ltd", "Prefers E-Class"],
  ["Sarah Lee", "sarah@company.com.au", "+61 400 111 222", "", "Airport regular"],
];

export function downloadCustomerTemplate() {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const csv = [HEADERS.join(","), ...SAMPLE.map((r) => r.map(esc).join(","))].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
  a.download = "yarra-customers-template.csv";
  a.click();
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  text = text.replace(/^\ufeff/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim()));
}

type Parsed = { error?: string; dup?: boolean; data: { name: string; email: string | null; phone: string | null; company: string | null; notes: string | null } };

export function CustomerImport({ existingEmails, onClose, onDone }: { existingEmails: string[]; onClose: () => void; onDone: () => void }) {
  const [rows, setRows] = useState<Parsed[] | null>(null);
  const [skipDup, setSkipDup] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function onFile(file: File) {
    setMsg("");
    const all = parseCsv(await file.text());
    if (all.length < 2) { setMsg("The file is empty. Use the template and add at least one customer."); return; }
    const head = (all[0] ?? []).map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
    if (!head.includes("name")) { setMsg('The first row must contain the column "name". Download the template to see the format.'); return; }
    const emails = new Set(existingEmails.map((e) => e.toLowerCase()));
    setRows(all.slice(1).map((r): Parsed => {
      const g = (k: string) => (head.indexOf(k) >= 0 ? (r[head.indexOf(k)] ?? "").trim() : "");
      const email = g("email");
      let error: string | undefined;
      if (!g("name")) error = "Name is missing";
      else if (email && !/^\S+@\S+\.\S+$/.test(email)) error = "Email is not valid";
      const p: Parsed = {
        dup: !!email && emails.has(email.toLowerCase()),
        data: { name: g("name").slice(0, 200), email: email || null, phone: g("phone") || null, company: g("company") || null, notes: g("notes") || null },
      };
      if (error) p.error = error;
      return p;
    }));
  }

  const valid = (rows ?? []).filter((r) => !r.error && !(skipDup && r.dup));

  async function doImport() {
    if (!valid.length) return;
    setBusy(true);
    const { error } = await supabase.from("customers").insert(valid.map((r) => r.data));
    setBusy(false);
    if (error) { setMsg("Import failed: " + error.message); return; }
    onDone();
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="admin-glass max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-2xl text-foreground">Import customers from CSV</h2>
          <Button variant="ghost" onClick={onClose} aria-label="Close"><X className="size-5 text-muted-foreground/60" /></Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-primary/20 bg-card/60 p-5">
            <p className="font-display text-sm uppercase tracking-[0.18em] text-foreground">1. Get the template</p>
            <p className="mt-2 text-xs text-muted-foreground/60">Columns: {HEADERS.join(", ")}. Only <b>name</b> is required.</p>
            <Button variant="ghost" onClick={downloadCustomerTemplate} className="btn-outline-light mt-4"><Download className="size-4" /> Download template</Button>
          </div>
          <label className="cursor-pointer rounded-lg border-2 border-dashed border-primary/35 bg-primary/5 p-5 transition-colors duration-500 hover:bg-primary/10">
            <p className="font-display text-sm uppercase tracking-[0.18em] text-foreground">2. Upload your file</p>
            <p className="mt-2 text-xs text-muted-foreground/60">Fill the template in Excel or Google Sheets and save as CSV.</p>
            <span className="btn-gold mt-4 inline-flex"><Upload className="size-4" /> Choose CSV file</span>
            <input type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
          </label>
        </div>
        {msg && <p className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{msg}</p>}
        {rows && (
          <div className="mt-6">
            <div className="mb-3 flex flex-wrap items-center gap-4 text-sm">
              <span className="text-foreground">{rows.length} rows</span>
              <span className="text-success">{valid.length} ready</span>
              <span className="text-destructive">{rows.filter((r) => r.error).length} with errors</span>
              <span className="text-muted-foreground/70">{rows.filter((r) => r.dup).length} already exist</span>
              <label className="ml-auto flex items-center gap-2 text-muted-foreground/70"><input type="checkbox" checked={skipDup} onChange={(e) => setSkipDup(e.target.checked)} className="accent-[var(--gold)]" /> Skip existing emails</label>
            </div>
            <div className="max-h-72 overflow-auto rounded-lg border border-primary/15">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-card text-left uppercase tracking-widest text-muted-foreground/50"><tr><th className="p-3"></th><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Phone</th><th className="p-3">Company</th><th className="p-3">Note</th></tr></thead>
                <tbody>{rows.map((r, i) => (
                  <tr key={i} className="border-t border-primary/10">
                    <td className="p-3">{r.error ? <AlertTriangle className="size-4 text-destructive" /> : <CheckCircle2 className={`size-4 ${r.dup && skipDup ? "text-muted-foreground/40" : "text-success"}`} />}</td>
                    <td className="p-3 text-foreground">{r.data.name || ","}</td><td className="p-3">{r.data.email}</td><td className="p-3">{r.data.phone}</td><td className="p-3">{r.data.company}</td>
                    <td className="p-3 text-destructive">{r.error ?? (r.dup ? "Already exists" : "")}</td>
                  </tr>))}</tbody>
              </table>
            </div>
            <Button variant="ghost" disabled={busy || !valid.length} onClick={doImport} className="btn-gold mt-5 w-full justify-center disabled:opacity-50">{busy ? "Importing…" : `Import ${valid.length} customers`}</Button>
          </div>
        )}
      </div>
    </div>
  );
}
