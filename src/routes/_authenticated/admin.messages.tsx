import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Mail, MailOpen, Phone, Trash2, Reply, Search, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { PageTitle, Panel, Empty, fmtDate } from "@/components/admin/ui";
import { appAlert, appConfirm, appPrompt } from "@/components/ui/app-dialog";

export const Route = createFileRoute("/_authenticated/admin/messages")({ head: () => ({ meta: [{ title: "Messages | Yarra Admin" },{ name: "description", content: "Private Yarra Executive Cars messages management." },{ property: "og:title", content: "Messages | Yarra Admin" },{ property: "og:description", content: "Private Yarra Executive Cars messages management." },{ property: "og:type", content: "website" },{ name: "twitter:card", content: "summary" },{ name: "robots", content: "noindex, nofollow" }] }), component: Messages });

type Msg = Tables<"contact_messages">;

function Messages() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<"all" | "contact" | "footer">("all");
  const [sel, setSel] = useState<Msg | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { data = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "messages"],
    queryFn: async () => { const { data, error } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false }); if (error) throw error; return data ?? []; },
  });
  const rows = data.filter((m) => (tab === "all" || m.source === tab) && [m.name, m.email, m.subject, m.message].join(" ").toLowerCase().includes(search.trim().toLowerCase()));

  async function openMsg(m: Msg) {
    setSel(m);
    setError("");
    if (!m.is_read) {
      const { error } = await supabase.from("contact_messages").update({ is_read: true }).eq("id", m.id);
      if (error) { setError("The submission could not be marked read."); return; }
      setSel({ ...m, is_read: true });
      qc.invalidateQueries({ queryKey: ["admin"] });
    }
  }
  async function toggleRead(m: Msg) {
    setBusy(true); setError("");
    const { error } = await supabase.from("contact_messages").update({ is_read: !m.is_read }).eq("id", m.id);
    setBusy(false);
    if (error) { setError("The read status could not be saved."); return; }
    setSel({ ...m, is_read: !m.is_read });
    qc.invalidateQueries({ queryKey: ["admin"] });
  }
  async function remove(id: string) {
    if (!(await appConfirm("Delete this submission?"))) return;
    setBusy(true); setError("");
    const { error } = await supabase.from("contact_messages").delete().eq("id", id);
    setBusy(false);
    if (error) { setError("The submission could not be deleted."); return; }
    setSel(null);
    qc.invalidateQueries({ queryKey: ["admin"] });
  }

  return (
    <div>
      <PageTitle eyebrow="Website" title="Form submissions" />
      <div className="mb-5 flex flex-wrap gap-2">
        {([["all", "All"], ["contact", "Contact page"], ["footer", "Footer form"]] as const).map(([k, l]) => (
          <Button variant={tab === k ? "default" : "outline"} key={k} onClick={() => { setTab(k); setSel(null); }} className="min-h-11 text-base">{l} ({k === "all" ? data.length : data.filter((m) => m.source === k).length})</Button>
        ))}
      </div>
      <div className="mb-5 flex gap-3"><label className="admin-input-wrap min-w-0 flex-1"><Search className="size-4" /><input className="admin-input-bare" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search submissions" aria-label="Search submissions" /></label><Button variant="outline" size="icon" aria-label="Refresh submissions" title="Refresh submissions" onClick={() => void refetch()}><RefreshCw /></Button></div>
      {(error || isError) && <p role="alert" className="mb-4 text-destructive">{error || "Form submissions could not be loaded. Please refresh."}</p>}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <Panel className="max-h-[70vh] overflow-y-auto">
          {isLoading ? <Empty text="Loading…" /> : rows.length === 0 ? <Empty text="No form submissions yet." /> : rows.map((m) => (
            <Button variant="ghost" key={m.id} onClick={() => openMsg(m)} className={`block h-auto w-full min-w-0 whitespace-normal rounded-none border-b border-primary/10 px-5 py-4 text-left transition-colors hover:bg-primary/5 ${sel?.id === m.id ? "bg-primary/10" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <p className={`truncate text-base ${m.is_read ? "text-muted-foreground" : "font-semibold text-foreground"}`}>{!m.is_read && <span className="mr-2 inline-block size-2 rounded-full bg-primary" />}{m.name}</p>
                <span className="shrink-0 text-sm text-muted-foreground">{m.source}</span>
              </div>
              <p className="mt-2 truncate text-base text-muted-foreground">{m.message}</p>
              <p className="mt-2 text-sm text-muted-foreground">{fmtDate(m.created_at)}</p>
            </Button>
          ))}
        </Panel>
        <section className="min-w-0 p-2 sm:p-6">
          {!sel ? <Empty text="Select a message to read it." /> : (
            <div>
              <p className="text-base font-medium text-primary">{sel.source === "footer" ? "Footer form" : "Contact page"}</p>
              <h2 className="mt-2 font-display text-2xl text-foreground">{sel.subject || `Message from ${sel.name}`}</h2>
              <p className="mt-2 text-base text-muted-foreground">{fmtDate(sel.created_at)}</p>
              <div className="mt-5 flex flex-wrap gap-4 text-base">
                <a href={`mailto:${encodeURIComponent(sel.email)}`} className="inline-flex min-w-0 items-center gap-2 break-all hover:text-primary"><Mail className="size-4 shrink-0 text-primary" />{sel.email}</a>
                {sel.phone && <a href={`tel:${encodeURIComponent(sel.phone)}`} className="inline-flex items-center gap-2 hover:text-primary"><Phone className="size-4 text-primary" />{sel.phone}</a>}
              </div>
              <div className="mt-6 whitespace-pre-wrap break-words border-y border-border py-6 text-base leading-relaxed text-foreground">{sel.message}</div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild><a href={`mailto:${encodeURIComponent(sel.email)}?subject=${encodeURIComponent("Re: " + (sel.subject || "Your enquiry"))}`}><Reply className="size-4" /> Reply</a></Button>
                <Button variant="outline" disabled={busy} onClick={() => toggleRead(sel)}>{sel.is_read ? <><Mail className="size-4" /> Mark unread</> : <><MailOpen className="size-4" /> Mark read</>}</Button>
                <Button variant="ghost" disabled={busy} onClick={() => remove(sel.id)} className="text-destructive"><Trash2 className="size-4" /> Delete</Button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
