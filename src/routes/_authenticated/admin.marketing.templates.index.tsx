import { adminMeta } from "@/lib/admin-meta";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Copy, Trash2, Pencil, Send } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle, Panel, Empty } from "@/components/admin/ui";
import { NEWSLETTERS, NEWSLETTER_CATEGORIES } from "@/lib/email-newsletters";
import { useMktTemplates } from "@/lib/marketing-data";
import { newBlock, DEFAULT_STYLE, type EmailDesign } from "@/lib/email-design";
import { Thumb, createCampaign } from "@/components/admin/MarketingBits";
import { appAlert, appConfirm, appPrompt } from "@/components/ui/app-dialog";

export const Route = createFileRoute("/_authenticated/admin/marketing/templates/")({ head: () => adminMeta("Marketing templates"), component: Templates });

function Templates() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const mine = useMktTemplates().data ?? [];
  const [tab, setTab] = useState<"gallery" | "mine">("gallery");
  const [cat, setCat] = useState("All");
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });

  async function customise(name: string, subject: string, design: EmailDesign, category = "My templates") {
    const { data, error } = await supabase.from("mkt_templates").insert({ name, subject, design: design as never, category }).select("id").single();
    if (error) { toast.error("The template could not be saved."); return; }
    refresh(); if (data) navigate({ to: "/admin/marketing/templates/$id", params: { id: data.id } });
  }
  async function use(name: string, subject: string, design: EmailDesign) {
    const id = await createCampaign({ name, subject, design }); refresh();
    navigate({ to: "/admin/marketing/campaigns/$id", params: { id } });
  }
  const blank = (): EmailDesign => ({ v: 2, preheader: "", style: DEFAULT_STYLE, blocks: [newBlock("header"), newBlock("heading"), newBlock("text"), newBlock("footer")] });

  const list = NEWSLETTERS.filter((n) => cat === "All" || n.category === cat);
  return (
    <div>
      <PageTitle eyebrow="Email marketing" title="Templates" action={<button onClick={() => customise("New template", "", blank())} className="btn-gold"><Plus className="size-4" /> Create template</button>} />
      <div className="mb-5 flex gap-2">
        <button onClick={() => setTab("gallery")} className={`rounded-full px-4 py-2 text-sm ${tab === "gallery" ? "bg-primary text-primary-foreground text-foreground" : "text-muted-foreground/70 hover:bg-primary/10"}`}>Yarra templates ({NEWSLETTERS.length})</button>
        <button onClick={() => setTab("mine")} className={`rounded-full px-4 py-2 text-sm ${tab === "mine" ? "bg-primary text-primary-foreground text-foreground" : "text-muted-foreground/70 hover:bg-primary/10"}`}>My templates ({mine.length})</button>
      </div>
      {tab === "gallery" ? (
        <>
          <div className="mb-5 flex flex-wrap gap-1.5">{NEWSLETTER_CATEGORIES.map((c) => <button key={c} onClick={() => setCat(c)} className={`rounded-full border px-3 py-1 text-xs ${cat === c ? "border-primary bg-primary/15 text-foreground" : "border-primary/20 text-muted-foreground/60"}`}>{c}</button>)}</div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {list.map((n) => (
              <div key={n.key}>
                <Thumb name={n.name} sub={n.category} design={n.design()} onPick={() => use(n.name, n.subject, n.design())} />
                <div className="mt-2 flex gap-2">
                  <button onClick={() => use(n.name, n.subject, n.design())} className="btn-gold flex-1 justify-center py-2 text-xs"><Send className="size-3.5" /> Use</button>
                  <button onClick={() => customise(n.name, n.subject, n.design(), n.category)} className="btn-outline-light flex-1 justify-center py-2 text-xs"><Pencil className="size-3.5" /> Customise</button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : mine.length === 0 ? <Panel><Empty text="No saved templates yet. Customise a Yarra template or create your own." /></Panel> : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {mine.map((t) => (
            <div key={t.id}>
              <Thumb name={t.name} sub={t.category} design={t.design as EmailDesign} onPick={() => navigate({ to: "/admin/marketing/templates/$id", params: { id: t.id } })} />
              <div className="mt-2 flex gap-2">
                <Link to="/admin/marketing/templates/$id" params={{ id: t.id }} className="btn-outline-light flex-1 justify-center py-2 text-xs"><Pencil className="size-3.5" /> Edit</Link>
                <button title="Use in campaign" onClick={() => use(t.name, t.subject, t.design as EmailDesign)} className="btn-outline-light py-2 text-xs"><Send className="size-3.5" /></button>
                <button title="Duplicate" onClick={async () => { const { error } = await supabase.from("mkt_templates").insert({ name: `${t.name} (copy)`, subject: t.subject, design: t.design as never, category: t.category }); if (error) { toast.error("The template could not be duplicated."); return; } refresh(); }} className="btn-outline-light py-2 text-xs"><Copy className="size-3.5" /></button>
                <button title="Delete" onClick={async () => { if ((await appConfirm("Delete this template?"))) { const { error } = await supabase.from("mkt_templates").delete().eq("id", t.id); if (error) { toast.error("The template could not be deleted."); return; } refresh(); } }} className="btn-outline-light py-2 text-xs text-destructive"><Trash2 className="size-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
