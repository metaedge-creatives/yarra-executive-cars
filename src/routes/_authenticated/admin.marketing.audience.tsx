import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Plus, Search, Upload, Download, Trash2, Tag, UserX, UserCheck, FolderPlus, X, Pencil, Sparkles, Users, FileDown } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle, Panel, Empty } from "@/components/admin/ui";
import { downloadCsv } from "@/lib/admin-data";
import { useAudienceCtx } from "@/lib/marketing-data";
import { groupContacts, RULE_FIELDS, type Contact, type Group, type Rule } from "@/lib/marketing";
import { appAlert, appConfirm, appPrompt } from "@/components/ui/app-dialog";
import { adminMeta } from "@/lib/admin-meta";

export const Route = createFileRoute("/_authenticated/admin/marketing/audience")({ head:()=>adminMeta("Audience"), component: Audience });

const PAGE = 50;

function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ""; let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
    else if (ch === '"') q = true; else if (ch === ",") { row.push(cell); cell = ""; } else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()));
}

function Audience() {
  const qc = useQueryClient();
  const ctx = useAudienceCtx();
  const [tab, setTab] = useState<"contacts" | "groups">("contacts");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [groupF, setGroupF] = useState("all");
  const [tagF, setTagF] = useState("all");
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [edit, setEdit] = useState<Partial<Contact> | null>(null);
  const [view, setView] = useState<Contact | null>(null);
  const [gEdit, setGEdit] = useState<Partial<Group> | null>(null);
  const [importRows, setImportRows] = useState<{ email: string; first_name: string; last_name: string; phone: string; company: string; tags: string[] }[] | null>(null);
  const [importGroup, setImportGroup] = useState("");
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });

  const contacts = ctx?.contacts ?? [];
  const groups = ctx?.groups ?? [];
  const allTags = useMemo(() => [...new Set(contacts.flatMap((c) => c.tags))].sort(), [contacts]);
  const filtered = useMemo(() => {
    if (!ctx) return [];
    const gset = groupF === "all" ? null : new Set(groupContacts(groups.find((g) => g.id === groupF)!, ctx).map((c) => c.id));
    const s = q.toLowerCase();
    return contacts.filter((c) => (status === "all" || c.status === status) && (tagF === "all" || c.tags.includes(tagF)) && (!gset || gset.has(c.id)) && (!s || `${c.email} ${c.first_name} ${c.last_name} ${c.phone ?? ""} ${c.company ?? ""}`.toLowerCase().includes(s)));
  }, [ctx, contacts, groups, q, status, tagF, groupF]);
  const rows = filtered.slice(page * PAGE, page * PAGE + PAGE);
  const ids = [...sel];

  async function saveContact() {
    const e = edit!;
    const email = (e.email ?? "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return void toast.error("Enter a valid email.");
    const row = { email, first_name: e.first_name ?? "", last_name: e.last_name ?? "", phone: e.phone ?? null, company: e.company ?? null, notes: e.notes ?? null, tags: e.tags ?? [], status: e.status ?? "subscribed" };
    const { error } = e.id ? await supabase.from("mkt_contacts").update(row).eq("id", e.id) : await supabase.from("mkt_contacts").insert({ ...row, source: "manual" });
    if (error) return void toast.error(error.message.includes("duplicate") ? "A contact with this email already exists." : error.message);
    setEdit(null); refresh(); toast.success("Contact saved");
  }
  async function bulk(action: "delete" | "unsub" | "resub" | "tag" | "untag" | "group" | "ungroup", arg?: string) {
    if (!ids.length) return;
    if (action === "delete") { if (!(await appConfirm(`Delete ${ids.length} contact(s)?`))) return; await supabase.from("mkt_contacts").delete().in("id", ids); }
    if (action === "unsub") await supabase.from("mkt_contacts").update({ status: "unsubscribed", unsubscribed_at: new Date().toISOString() }).in("id", ids);
    if (action === "resub") await supabase.from("mkt_contacts").update({ status: "subscribed", unsubscribed_at: null }).in("id", ids);
    if ((action === "tag" || action === "untag") && arg) {
      const t = arg.trim().toLowerCase();
      for (const c of contacts.filter((x) => sel.has(x.id))) {
        const tags = action === "tag" ? [...new Set([...c.tags, t])] : c.tags.filter((x) => x !== t);
        await supabase.from("mkt_contacts").update({ tags }).eq("id", c.id);
      }
    }
    if (action === "group" && arg) await supabase.from("mkt_group_members").upsert(ids.map((id) => ({ group_id: arg, contact_id: id })), { onConflict: "group_id,contact_id", ignoreDuplicates: true });
    if (action === "ungroup" && arg) await supabase.from("mkt_group_members").delete().eq("group_id", arg).in("contact_id", ids);
    setSel(new Set()); refresh(); toast.success("Done");
  }

  async function readFile(file: File) {
    const all = parseCsv(await file.text());
    const head = (all[0] ?? []).map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
    const idx = (k: string[]) => head.findIndex((h) => k.includes(h));
    const ie = idx(["email", "email_address", "e-mail"]);
    if (ie < 0) return void toast.error("The file needs an 'email' column. Download the template to see the format.");
    const fi = idx(["first_name", "first", "firstname", "name"]), li = idx(["last_name", "last", "lastname", "surname"]), pi = idx(["phone", "mobile"]), ci = idx(["company", "organisation", "organization"]), ti = idx(["tags", "tag"]);
    const seen = new Set<string>();
    const out = all.slice(1).map((r) => ({ email: (r[ie] ?? "").trim().toLowerCase(), first_name: fi >= 0 ? (r[fi] ?? "").trim() : "", last_name: li >= 0 ? (r[li] ?? "").trim() : "", phone: pi >= 0 ? (r[pi] ?? "").trim() : "", company: ci >= 0 ? (r[ci] ?? "").trim() : "", tags: ti >= 0 ? (r[ti] ?? "").split(/[;|]/).map((t) => t.trim().toLowerCase()).filter(Boolean) : [] }))
      .filter((r) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email) && !seen.has(r.email) && (seen.add(r.email), true));
    if (!out.length) return void toast.error("No valid email addresses found.");
    setImportRows(out);
  }
  async function runImport() {
    const rows = importRows!;
    const existing = new Set(contacts.map((c) => c.email));
    const fresh = rows.filter((r) => !existing.has(r.email));
    for (let i = 0; i < fresh.length; i += 500) {
      const { error } = await supabase.from("mkt_contacts").upsert(fresh.slice(i, i + 500).map((r) => ({ ...r, phone: r.phone || null, company: r.company || null, source: "import", tags: r.tags.length ? r.tags : ["import"] })), { onConflict: "email", ignoreDuplicates: true });
      if (error) return void toast.error(error.message);
    }
    if (importGroup) {
      const { data: all } = await supabase.from("mkt_contacts").select("id,email").in("email", rows.map((r) => r.email).slice(0, 1000));
      if (all?.length) await supabase.from("mkt_group_members").upsert(all.map((c) => ({ group_id: importGroup, contact_id: c.id })), { onConflict: "group_id,contact_id", ignoreDuplicates: true });
    }
    toast.success(`Imported ${fresh.length} new contact(s). ${rows.length - fresh.length} already existed.`);
    setImportRows(null); setImportGroup(""); refresh();
  }

  async function saveGroup() {
    const g = gEdit!;
    if (!g.name?.trim()) return void toast.error("Give the group a name.");
    const row = { name: g.name.trim(), description: g.description ?? "", color: g.color ?? "#306F91", kind: g.kind ?? "static", rules: (g.rules ?? []) as never };
    const { error } = g.id ? await supabase.from("mkt_groups").update(row).eq("id", g.id) : await supabase.from("mkt_groups").insert(row);
    if (error) return void toast.error(error.message);
    setGEdit(null); refresh(); toast.success("Group saved");
  }

  const groupsOf = (c: Contact) => ctx ? groups.filter((g) => groupContacts(g, ctx).some((x) => x.id === c.id)) : [];

  return (
    <div>
      <PageTitle eyebrow="Email marketing" title="Audience" action={tab === "contacts" ? (
        <div className="flex flex-wrap gap-2">
          <button onClick={() => downloadCsv("contacts-template.csv", [{ email: "jane@example.com", first_name: "Jane", last_name: "Citizen", phone: "+61 400 000 000", company: "Acme Pty Ltd", tags: "vip;corporate" }])} className="btn-outline-light"><FileDown className="size-4" /> Template</button>
          <label className="btn-outline-light cursor-pointer"><Upload className="size-4" /> Import CSV<input type="file" accept=".csv,text/csv" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) readFile(f); e.target.value = ""; }} /></label>
          <button onClick={() => downloadCsv("contacts.csv", filtered.map((c) => ({ email: c.email, first_name: c.first_name, last_name: c.last_name, phone: c.phone ?? "", company: c.company ?? "", status: c.status, tags: c.tags.join(";"), source: c.source, added: c.created_at })))} className="btn-outline-light"><Download className="size-4" /> Export</button>
          <button onClick={() => setEdit({ status: "subscribed", tags: [] })} className="btn-gold"><Plus className="size-4" /> Add contact</button>
        </div>
      ) : <button onClick={() => setGEdit({ kind: "static", color: "#306F91", rules: [] })} className="btn-gold"><Plus className="size-4" /> New group</button>} />

      <div className="mb-5 flex gap-2">
        <button onClick={() => setTab("contacts")} className={`rounded-full px-4 py-2 text-sm ${tab === "contacts" ? "bg-primary text-primary-foreground text-foreground" : "text-muted-foreground/70 hover:bg-primary/10"}`}>Contacts ({contacts.length})</button>
        <button onClick={() => setTab("groups")} className={`rounded-full px-4 py-2 text-sm ${tab === "groups" ? "bg-primary text-primary-foreground text-foreground" : "text-muted-foreground/70 hover:bg-primary/10"}`}>Groups ({groups.length})</button>
      </div>

      {tab === "contacts" ? (
        <Panel className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-primary/10 p-4 xl:flex-row xl:items-center">
            <label className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/40" /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Search name, email, phone, company" className="admin-input !pl-9" /></label>
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }} className="admin-input xl:w-40"><option value="all">All statuses</option><option value="subscribed">Subscribed</option><option value="unsubscribed">Unsubscribed</option></select>
            <select value={groupF} onChange={(e) => { setGroupF(e.target.value); setPage(0); }} className="admin-input xl:w-44"><option value="all">All groups</option>{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
            <select value={tagF} onChange={(e) => { setTagF(e.target.value); setPage(0); }} className="admin-input xl:w-40"><option value="all">All tags</option>{allTags.map((t) => <option key={t} value={t}>{t}</option>)}</select>
          </div>
          {sel.size > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-b border-primary/10 bg-primary/5 px-4 py-3 text-sm">
              <span className="mr-2 text-foreground">{sel.size} selected</span>
              <select defaultValue="" onChange={(e) => { if (e.target.value) bulk("group", e.target.value); e.target.value = ""; }} className="admin-input w-auto py-1.5 text-xs"><option value="">Add to group…</option>{groups.filter((g) => g.kind === "static").map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
              {groupF !== "all" && groups.find((g) => g.id === groupF)?.kind === "static" && <button onClick={() => bulk("ungroup", groupF)} className="btn-outline-light py-1.5 text-xs">Remove from this group</button>}
              <button onClick={async () => { const t = (await appPrompt("Tag to add")); if (t) bulk("tag", t); }} className="btn-outline-light py-1.5 text-xs"><Tag className="size-3.5" /> Add tag</button>
              <button onClick={async () => { const t = (await appPrompt("Tag to remove")); if (t) bulk("untag", t); }} className="btn-outline-light py-1.5 text-xs">Remove tag</button>
              <button onClick={() => bulk("unsub")} className="btn-outline-light py-1.5 text-xs"><UserX className="size-3.5" /> Unsubscribe</button>
              <button onClick={() => bulk("resub")} className="btn-outline-light py-1.5 text-xs"><UserCheck className="size-3.5" /> Resubscribe</button>
              <button onClick={() => bulk("delete")} className="btn-outline-light py-1.5 text-xs text-destructive"><Trash2 className="size-3.5" /> Delete</button>
            </div>
          )}
          {!ctx ? <Empty text="Loading…" /> : rows.length === 0 ? <Empty text="No contacts match." /> : (
            <div className="overflow-x-auto">
              <table className="admin-stack w-full text-sm">
                <thead><tr className="text-left text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground/50">
                  <th className="w-10 px-4 py-3"><input type="checkbox" checked={filtered.length > 0 && sel.size === filtered.length} onChange={(e) => setSel(e.target.checked ? new Set(filtered.map((c) => c.id)) : new Set())} className="accent-[#306F91]" /></th>
                  <th className="px-3 py-3">Contact</th><th className="px-3 py-3">Phone</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Tags</th><th className="px-3 py-3">Source</th><th className="px-3 py-3">Added</th><th />
                </tr></thead>
                <tbody>{rows.map((c) => (
                  <tr key={c.id} className="border-t border-primary/10 hover:bg-primary/5">
                    <td className="px-4 py-3"><input type="checkbox" checked={sel.has(c.id)} onChange={(e) => { const n = new Set(sel); if (e.target.checked) n.add(c.id); else n.delete(c.id); setSel(n); }} className="accent-[#306F91]" /></td>
                    <td className="px-3 py-3"><button onClick={() => setView(c)} className="text-left"><p className="text-foreground hover:text-primary">{[c.first_name, c.last_name].filter(Boolean).join(" ") || "-"}</p><p className="text-xs text-muted-foreground/55">{c.email}</p></button></td>
                    <td className="px-3 py-3 text-muted-foreground/70">{c.phone || "-"}</td>
                    <td className="px-3 py-3"><span className={`rounded-full border px-2 py-0.5 text-[0.65rem] ${c.status === "subscribed" ? "border-success-200 bg-success-50 text-success-700" : "border-destructive/30 bg-destructive/10 text-destructive"}`}>{c.status}</span></td>
                    <td className="px-3 py-3"><div className="flex max-w-[220px] flex-wrap gap-1">{c.tags.map((t) => <span key={t} className="rounded-full bg-primary/10 px-2 py-0.5 text-[0.65rem] text-primary">{t}</span>)}</div></td>
                    <td className="px-3 py-3 text-xs capitalize text-muted-foreground/60">{c.source}</td>
                    <td className="px-3 py-3 text-xs text-muted-foreground/60">{format(new Date(c.created_at), "d MMM yyyy")}</td>
                    <td className="px-3 py-3"><button onClick={() => setEdit(c)} className="text-muted-foreground/50 hover:text-primary"><Pencil className="size-4" /></button></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
          {filtered.length > PAGE && (
            <div className="flex items-center justify-between border-t border-primary/10 px-4 py-3 text-xs text-muted-foreground/60">
              <span>{page * PAGE + 1}-{Math.min(filtered.length, (page + 1) * PAGE)} of {filtered.length}</span>
              <div className="flex gap-2"><button disabled={!page} onClick={() => setPage(page - 1)} className="btn-outline-light py-1 text-xs disabled:opacity-40">Previous</button><button disabled={(page + 1) * PAGE >= filtered.length} onClick={() => setPage(page + 1)} className="btn-outline-light py-1 text-xs disabled:opacity-40">Next</button></div>
            </div>
          )}
        </Panel>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {groups.length === 0 && <Panel className="sm:col-span-2 xl:col-span-3"><Empty text="No groups yet. Create groups like VIP, Corporate or Airport clients, then send campaigns to them." /></Panel>}
          {groups.map((g) => {
            const n = ctx ? groupContacts(g, ctx).length : 0;
            return (
              <Panel key={g.id} className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl" style={{ background: g.color + "22", color: g.color }}>{g.kind === "smart" ? <Sparkles className="size-5" /> : <Users className="size-5" />}</span><div><p className="font-display text-lg text-foreground">{g.name}</p><p className="text-xs text-muted-foreground/55">{g.kind === "smart" ? "Smart group (updates automatically)" : "Group"}</p></div></div>
                  <div className="flex gap-2"><button onClick={() => setGEdit(g)} className="text-muted-foreground/50 hover:text-primary"><Pencil className="size-4" /></button><button onClick={async () => { if ((await appConfirm(`Delete group "${g.name}"? Contacts are kept.`))) { await supabase.from("mkt_groups").delete().eq("id", g.id); refresh(); } }} className="text-destructive/60 hover:text-destructive"><Trash2 className="size-4" /></button></div>
                </div>
                {g.description && <p className="mt-3 text-sm text-muted-foreground/65">{g.description}</p>}
                {g.kind === "smart" && <p className="mt-2 text-xs text-muted-foreground/55">{((g.rules as Rule[]) ?? []).map((r) => `${RULE_FIELDS.find((f) => f.k === r.field)?.l} ${r.value}`).join(" · ") || "No rules yet"}</p>}
                <div className="mt-4 flex items-center justify-between"><p className="font-display text-2xl text-foreground">{n} <span className="text-sm text-muted-foreground/50">contacts</span></p><button onClick={() => { setTab("contacts"); setGroupF(g.id); setPage(0); }} className="text-sm text-primary hover:underline">View contacts</button></div>
              </Panel>
            );
          })}
        </div>
      )}

      {edit && (
        <Modal title={edit.id ? "Edit contact" : "Add contact"} onClose={() => setEdit(null)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2"><span className="admin-label">Email</span><input className="admin-input" value={edit.email ?? ""} onChange={(e) => setEdit({ ...edit, email: e.target.value })} /></label>
            <label><span className="admin-label">First name</span><input className="admin-input" value={edit.first_name ?? ""} onChange={(e) => setEdit({ ...edit, first_name: e.target.value })} /></label>
            <label><span className="admin-label">Last name</span><input className="admin-input" value={edit.last_name ?? ""} onChange={(e) => setEdit({ ...edit, last_name: e.target.value })} /></label>
            <label><span className="admin-label">Phone</span><input className="admin-input" value={edit.phone ?? ""} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></label>
            <label><span className="admin-label">Company</span><input className="admin-input" value={edit.company ?? ""} onChange={(e) => setEdit({ ...edit, company: e.target.value })} /></label>
            <label><span className="admin-label">Status</span><select className="admin-input" value={edit.status ?? "subscribed"} onChange={(e) => setEdit({ ...edit, status: e.target.value })}><option value="subscribed">Subscribed</option><option value="unsubscribed">Unsubscribed</option></select></label>
            <label><span className="admin-label">Tags (comma separated)</span><input className="admin-input" defaultValue={(edit.tags ?? []).join(", ")} onBlur={(e) => setEdit({ ...edit, tags: e.target.value.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean) })} /></label>
            <label className="sm:col-span-2"><span className="admin-label">Notes</span><textarea rows={3} className="admin-input" value={edit.notes ?? ""} onChange={(e) => setEdit({ ...edit, notes: e.target.value })} /></label>
          </div>
          <div className="mt-5 flex justify-end gap-2"><button onClick={() => setEdit(null)} className="btn-outline-light">Cancel</button><button onClick={saveContact} className="btn-gold">Save contact</button></div>
        </Modal>
      )}

      {view && <ContactView c={view} groups={groupsOf(view)} onClose={() => setView(null)} onEdit={() => { setEdit(view); setView(null); }} />}

      {gEdit && (
        <Modal title={gEdit.id ? "Edit group" : "New group"} onClose={() => setGEdit(null)}>
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
              <label><span className="admin-label">Name</span><input className="admin-input" value={gEdit.name ?? ""} onChange={(e) => setGEdit({ ...gEdit, name: e.target.value })} placeholder="e.g. VIP clients" /></label>
              <label><span className="admin-label">Colour</span><input type="color" value={gEdit.color ?? "#306F91"} onChange={(e) => setGEdit({ ...gEdit, color: e.target.value })} className="h-11 w-16 rounded-xl border border-primary/25 bg-card p-1" /></label>
            </div>
            <label className="block"><span className="admin-label">Description</span><input className="admin-input" value={gEdit.description ?? ""} onChange={(e) => setGEdit({ ...gEdit, description: e.target.value })} /></label>
            <div className="grid gap-2 sm:grid-cols-2">
              {[{ k: "static", t: "Regular group", d: "You choose who's in it (select contacts → Add to group)." }, { k: "smart", t: "Smart group", d: "Contacts are added automatically by rules." }].map((o) => (
                <button key={o.k} onClick={() => setGEdit({ ...gEdit, kind: o.k })} className={`rounded-2xl border p-4 text-left ${gEdit.kind === o.k ? "border-primary bg-primary/10" : "border-primary/20"}`}><p className="text-sm text-foreground">{o.t}</p><p className="text-xs text-muted-foreground/55">{o.d}</p></button>
              ))}
            </div>
            {gEdit.kind === "smart" && (
              <div className="space-y-2 rounded-2xl border border-primary/15 p-4">
                <p className="text-xs text-muted-foreground/60">Contacts must match <strong>all</strong> of these rules:</p>
                {((gEdit.rules as Rule[]) ?? []).map((r, i) => {
                  const rules = (gEdit.rules as Rule[]) ?? [];
                  const set = (p: Partial<Rule>) => setGEdit({ ...gEdit, rules: rules.map((x, j) => (j === i ? { ...x, ...p } : x)) as never });
                  return (
                    <div key={i} className="flex gap-2">
                      <select className="admin-input" value={r.field} onChange={(e) => set({ field: e.target.value as Rule["field"] })}>{RULE_FIELDS.map((f) => <option key={f.k} value={f.k}>{f.l}</option>)}</select>
                      <input className="admin-input" value={r.value} placeholder={RULE_FIELDS.find((f) => f.k === r.field)?.hint} onChange={(e) => set({ value: e.target.value })} />
                      <button onClick={() => setGEdit({ ...gEdit, rules: rules.filter((_, j) => j !== i) as never })} className="text-destructive"><X className="size-4" /></button>
                    </div>
                  );
                })}
                <button onClick={() => setGEdit({ ...gEdit, rules: [...(((gEdit.rules as Rule[]) ?? [])), { field: "tag", value: "" }] as never })} className="btn-outline-light py-1.5 text-xs"><Plus className="size-3.5" /> Add rule</button>
                {ctx && <p className="text-xs text-primary">Matches {groupContacts({ ...(gEdit as Group), kind: "smart" }, ctx).length} contacts right now.</p>}
              </div>
            )}
          </div>
          <div className="mt-5 flex justify-end gap-2"><button onClick={() => setGEdit(null)} className="btn-outline-light">Cancel</button><button onClick={saveGroup} className="btn-gold"><FolderPlus className="size-4" /> Save group</button></div>
        </Modal>
      )}

      {importRows && (
        <Modal title="Import contacts" onClose={() => setImportRows(null)}>
          <p className="text-sm text-muted-foreground/70">Found <strong>{importRows.length}</strong> valid contacts. {importRows.filter((r) => contacts.some((c) => c.email === r.email)).length} already exist and will be skipped.</p>
          <div className="mt-3 max-h-60 overflow-y-auto rounded-xl border border-primary/15 admin-scroll"><table className="w-full text-xs"><tbody>{importRows.slice(0, 50).map((r) => <tr key={r.email} className="border-t border-primary/10 first:border-0"><td className="px-3 py-1.5 text-foreground">{r.email}</td><td className="px-3 py-1.5 text-muted-foreground/70">{r.first_name} {r.last_name}</td><td className="px-3 py-1.5 text-muted-foreground/50">{r.tags.join(", ")}</td></tr>)}</tbody></table></div>
          <label className="mt-4 block"><span className="admin-label">Also add them to a group (optional)</span><select className="admin-input" value={importGroup} onChange={(e) => setImportGroup(e.target.value)}><option value="">No group</option>{groups.filter((g) => g.kind === "static").map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
          <p className="mt-3 text-xs text-muted-foreground/50">Only import people who have agreed to receive emails from you.</p>
          <div className="mt-5 flex justify-end gap-2"><button onClick={() => setImportRows(null)} className="btn-outline-light">Cancel</button><button onClick={runImport} className="btn-gold"><Upload className="size-4" /> Import</button></div>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4" onClick={onClose}>
      <div className="admin-glass max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-7 admin-scroll" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between"><p className="font-display text-2xl text-foreground">{title}</p><button onClick={onClose} aria-label="Close"><X className="size-5 text-muted-foreground/60" /></button></div>
        {children}
      </div>
    </div>
  );
}

function ContactView({ c, groups, onClose, onEdit }: { c: Contact; groups: Group[]; onClose: () => void; onEdit: () => void }) {
  const { data: hist = [] } = useQuery({ queryKey: ["admin", "mkt_contact_hist", c.id], queryFn: async () => (await supabase.from("mkt_sends").select("id,status,sent_at,opened_at,clicked_at,open_count,click_count,mkt_campaigns(name,subject)").eq("contact_id", c.id).order("created_at", { ascending: false }).limit(100)).data ?? [] });
  return (
    <Modal title={[c.first_name, c.last_name].filter(Boolean).join(" ") || c.email} onClose={onClose}>
      <div className="grid gap-3 text-sm sm:grid-cols-2">
        <p><span className="text-muted-foreground/50">Email:</span> <span className="text-foreground">{c.email}</span></p>
        <p><span className="text-muted-foreground/50">Phone:</span> <span className="text-foreground">{c.phone || "-"}</span></p>
        <p><span className="text-muted-foreground/50">Company:</span> <span className="text-foreground">{c.company || "-"}</span></p>
        <p><span className="text-muted-foreground/50">Status:</span> <span className="text-foreground">{c.status}</span></p>
        <p><span className="text-muted-foreground/50">Source:</span> <span className="capitalize text-foreground">{c.source}</span></p>
        <p><span className="text-muted-foreground/50">Added:</span> <span className="text-foreground">{format(new Date(c.created_at), "d MMM yyyy")}</span></p>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">{groups.map((g) => <span key={g.id} className="rounded-full px-2.5 py-0.5 text-xs" style={{ background: g.color + "22", color: g.color }}>{g.name}</span>)}{c.tags.map((t) => <span key={t} className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs text-primary">#{t}</span>)}</div>
      {c.notes && <p className="mt-3 rounded-xl bg-primary/5 p-3 text-sm text-muted-foreground/75">{c.notes}</p>}
      <p className="admin-label mt-6">Email history</p>
      {hist.length === 0 ? <p className="mt-2 text-sm text-muted-foreground/50">No campaigns sent to this contact yet.</p> : (
        <ul className="mt-2 divide-y divide-primary/10">{hist.map((h) => (
          <li key={h.id} className="flex items-center justify-between gap-3 py-2 text-sm"><div className="min-w-0"><p className="truncate text-foreground">{h.mkt_campaigns?.name}</p><p className="text-xs text-muted-foreground/50">{h.sent_at ? format(new Date(h.sent_at), "d MMM yyyy") : h.status}</p></div><span className="text-xs text-muted-foreground/70">{h.clicked_at ? `Clicked (${h.click_count})` : h.opened_at ? `Opened (${h.open_count})` : h.status}</span></li>
        ))}</ul>
      )}
      <div className="mt-5 flex justify-end"><button onClick={onEdit} className="btn-gold"><Pencil className="size-4" /> Edit contact</button></div>
    </Modal>
  );
}
