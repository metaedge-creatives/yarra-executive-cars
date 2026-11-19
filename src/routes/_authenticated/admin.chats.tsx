import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { Send, XCircle, Mail, Phone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle, Panel, Empty } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { adminMeta } from "@/lib/admin-meta";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/chats")({
  head: () => adminMeta("Live chat"),
  validateSearch: (s) => z.object({ id: z.string().optional() }).parse(s),
  component: Chats,
});
const LABEL: Record<string, string> = { waiting: "Needs reply", human: "Active", ai: "Needs reply", closed: "Closed" };

function Chats() {
  const { id } = Route.useSearch();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const sessions = useQuery({ queryKey: ["admin", "chat_sessions"], refetchInterval: 5000,
    queryFn: async () => { const { data, error } = await supabase.from("chat_sessions").select("*").order("last_message_at", { ascending: false }).limit(200); if (error) throw error; return data ?? []; } });
  const msgs = useQuery({ queryKey: ["admin", "chat_messages", id], enabled: !!id, refetchInterval: 4000,
    queryFn: async () => { if (!id) return []; const { data, error } = await supabase.from("chat_messages").select("*").eq("session_id", id).order("created_at"); if (error) throw error; return data ?? []; } });
  const active = sessions.data?.find((s) => s.id === id);
  useEffect(() => { if (active?.admin_unread) void supabase.from("chat_sessions").update({ admin_unread: false }).eq("id", active.id).then(() => qc.invalidateQueries({ queryKey: ["admin", "chat_sessions"] })); }, [active?.id, active?.admin_unread, qc]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs.data?.length]);

  async function reply(e: React.FormEvent) {
    e.preventDefault(); if (!id || !text.trim()) return;
    const content = text.trim(); setText("");
    const { error } = await supabase.from("chat_messages").insert({ session_id: id, role: "admin", content });
    if (error) { toast.error("Reply could not be sent."); setText(content); return; }
    await supabase.from("chat_sessions").update({ status: "human", last_message_at: new Date().toISOString() }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin"] });
  }
  async function close() {
    if (!id) return;
    await supabase.from("chat_messages").insert({ session_id: id, role: "system", content: "This chat has been closed by the Yarra team. Thank you." });
    await supabase.from("chat_sessions").update({ status: "closed" }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin"] });
  }

  return <div>
    <PageTitle eyebrow="Sales & operations" title="Live chat" />
    <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
      <Panel className="max-h-[70vh] overflow-y-auto p-2">
        {!sessions.data?.length ? <Empty text="No chats yet. Website visitors will appear here." /> : sessions.data.map((s) =>
          <button key={s.id} onClick={() => navigate({ to: "/admin/chats", search: { id: s.id } })} className={`mb-1 w-full rounded-2xl px-4 py-3 text-left transition-colors ${s.id === id ? "bg-primary/10" : "hover:bg-primary/5"}`}>
            <div className="flex items-center justify-between gap-2"><span className="font-semibold">{s.name}</span>{s.admin_unread && <span className="size-2.5 rounded-full bg-primary" aria-label="Unread" />}</div>
            <p className="truncate text-sm text-muted-foreground">{s.email}</p>
            <span className="mt-1 inline-block rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium">{LABEL[s.status] ?? s.status}</span>
          </button>)}
      </Panel>
      <Panel className="flex min-h-[60vh] flex-col p-0">
        {!active ? <div className="grid flex-1 place-items-center p-10 text-muted-foreground">Select a chat to reply.</div> : <>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
            <div><p className="text-lg font-semibold">{active.name}</p><p className="mt-1 flex flex-wrap gap-4 text-sm text-muted-foreground"><a href={`mailto:${active.email}`} className="inline-flex items-center gap-1 hover:text-primary"><Mail className="size-4" />{active.email}</a><a href={`tel:${active.phone}`} className="inline-flex items-center gap-1 hover:text-primary"><Phone className="size-4" />{active.phone}</a></p></div>
            {active.status !== "closed" && <Button variant="outline" onClick={close}><XCircle className="size-4" />Close chat</Button>}
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-5">
            {msgs.isError && <p role="alert" className="text-sm text-destructive">Messages could not be loaded. Please try again later.</p>}
            {msgs.data?.map((m) => m.role === "system" ? <p key={m.id} className="text-center text-sm text-muted-foreground">{m.content}</p> :
              <div key={m.id} className={`flex ${m.role === "visitor" ? "justify-start" : "justify-end"}`}><div className={`min-w-0 max-w-[75%] break-words whitespace-pre-wrap rounded-2xl px-4 py-2.5 ${m.role === "visitor" ? "border border-border bg-background" : "admin-accent text-primary-foreground"}`}>{m.content}</div></div>)}
            <div ref={end} />
          </div>
          {active.status !== "closed" && <form onSubmit={reply} className="flex gap-2 border-t border-border p-4">
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={`Reply to ${active.name}...`} aria-label="Reply" className="admin-input min-w-0 flex-1" />
            <Button type="submit" disabled={!text.trim()}><Send className="size-4" />Send</Button>
          </form>}
        </>}
      </Panel>
    </div>
  </div>;
}
