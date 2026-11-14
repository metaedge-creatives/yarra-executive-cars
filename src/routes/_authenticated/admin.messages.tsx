import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Mail, MailOpen, Phone, Trash2, Reply } from "lucide-react";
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
  const { data = [], isLoading } = useQuery({
    queryKey: ["admin", "messages"],
    queryFn: async () => (await supabase.from("contact_messages").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const rows = data.filter((m) => tab === "all" || m.source === tab);

  async function openMsg(m: Msg) {
    setSel(m);
    if (!m.is_read) {
      await supabase.from("contact_messages").update({ is_read: true }).eq("id", m.id);
      qc.invalidateQueries({ queryKey: ["admin"] });
    }
  }
  async function toggleRead(m: Msg) {
    await supabase.from("contact_messages").update({ is_read: !m.is_read }).eq("id", m.id);
    setSel({ ...m, is_read: !m.is_read });
    qc.invalidateQueries({ queryKey: ["admin"] });
  }
  async function remove(id: string) {
    if (!(await appConfirm("Delete this submission?"))) return;
    await supabase.from("contact_messages").delete().eq("id", id);
    setSel(null);
    qc.invalidateQueries({ queryKey: ["admin"] });
  }

  return (
    <div>
      <PageTitle eyebrow="Website" title="Form submissions" />
      <div className="mb-5 flex gap-2">
        {([["all", "All"], ["contact", "Contact page"], ["footer", "Footer form"]] as const).map(([k, l]) => (
          <Button variant="ghost" key={k} onClick={() => setTab(k)} className={`rounded-full border px-4 py-2 text-xs uppercase tracking-widest transition-all duration-500 ${tab === k ? "border-primary bg-primary text-primary-foreground text-foreground" : "border-primary/25 text-muted-foreground/70 hover:border-primary/60"}`}>{l}</Button>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <Panel className="max-h-[70vh] overflow-y-auto">
          {isLoading ? <Empty text="Loading…" /> : rows.length === 0 ? <Empty text="No form submissions yet." /> : rows.map((m) => (
            <Button variant="ghost" key={m.id} onClick={() => openMsg(m)} className={`block w-full border-b border-primary/10 px-5 py-4 text-left transition-colors duration-500 hover:bg-primary/5 ${sel?.id === m.id ? "bg-primary/10" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <p className={`truncate text-sm ${m.is_read ? "text-muted-foreground/70" : "font-semibold text-foreground"}`}>{!m.is_read && <span className="mr-2 inline-block size-2 rounded-full bg-primary" />}{m.name}</p>
                <span className="shrink-0 rounded-full border border-primary/20 px-2 py-0.5 text-[0.55rem] uppercase tracking-widest text-muted-foreground/50">{m.source}</span>
              </div>
              <p className="mt-1 truncate text-xs text-muted-foreground/50">{m.message}</p>
              <p className="mt-1 text-[0.65rem] text-muted-foreground/35">{fmtDate(m.created_at)}</p>
            </Button>
          ))}
        </Panel>
        <Panel className="p-8">
          {!sel ? <Empty text="Select a message to read it." /> : (
            <div>
              <p className="font-display text-[0.65rem] uppercase tracking-[0.25em] text-primary">{sel.source === "footer" ? "Footer , Write to us" : "Contact page"}</p>
              <h2 className="mt-2 font-display text-2xl text-foreground">{sel.subject || `Message from ${sel.name}`}</h2>
              <p className="mt-1 text-xs text-muted-foreground/50">{fmtDate(sel.created_at)}</p>
              <div className="mt-5 flex flex-wrap gap-4 text-sm">
                <a href={`mailto:${sel.email}`} className="inline-flex items-center gap-2 hover:text-primary"><Mail className="size-4 text-primary" />{sel.email}</a>
                {sel.phone && <a href={`tel:${sel.phone}`} className="inline-flex items-center gap-2 hover:text-primary"><Phone className="size-4 text-primary" />{sel.phone}</a>}
              </div>
              <div className="mt-6 whitespace-pre-wrap rounded-lg border border-primary/15 bg-foreground/40 p-6 text-sm leading-relaxed text-foreground">{sel.message}</div>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={`mailto:${sel.email}?subject=${encodeURIComponent("Re: " + (sel.subject || "Your enquiry"))}`} className="btn-gold"><Reply className="size-4" /> Reply</a>
                <Button variant="ghost" onClick={() => toggleRead(sel)} className="btn-outline-light">{sel.is_read ? <><Mail className="size-4" /> Mark unread</> : <><MailOpen className="size-4" /> Mark read</>}</Button>
                <Button variant="ghost" onClick={() => remove(sel.id)} className="inline-flex items-center gap-2 px-3 text-sm text-destructive hover:underline"><Trash2 className="size-4" /> Delete</Button>
              </div>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
