import { adminMeta } from "@/lib/admin-meta";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowLeft, Save, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Panel } from "@/components/admin/ui";
import { EmailDesigner, inputCls as input, lblCls as lbl } from "@/components/admin/EmailDesigner";
import { parseDesign, type EmailDesign } from "@/lib/email-design";
import { SAMPLE_CONTACT, MERGE_TAGS } from "@/lib/marketing";
import { createCampaign } from "@/components/admin/MarketingBits";
import { appAlert, appConfirm, appPrompt } from "@/components/ui/app-dialog";

export const Route = createFileRoute("/_authenticated/admin/marketing/templates/$id")({ head: () => adminMeta("Marketing template editor"), component: TemplateEditor });

function TemplateEditor() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data: t } = useQuery({ queryKey: ["admin", "mkt_template", id], queryFn: async () => (await supabase.from("mkt_templates").select("*").eq("id", id).maybeSingle()).data });
  const [f, setF] = useState({ name: "", category: "", subject: "" });
  const [design, setDesign] = useState<EmailDesign | null>(null);
  useEffect(() => {
    if (t && !design) { setF({ name: t.name, category: t.category, subject: t.subject }); const d = t.design as EmailDesign; setDesign(d?.v === 2 ? d : parseDesign("")); }
  }, [t, design]);
  if (!design) return <p className="py-20 text-center text-sm text-muted-foreground/50">Loading…</p>;

  async function save() {
    const { error } = await supabase.from("mkt_templates").update({ ...f, design: design as never, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) { toast.error(error.message); return false; }
    qc.invalidateQueries({ queryKey: ["admin"] }); toast.success("Template saved"); return true;
  }

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div><Link to="/admin/marketing/templates" className="inline-flex items-center gap-1 text-sm text-muted-foreground/60 hover:text-primary"><ArrowLeft className="size-4" /> Templates</Link><h1 className="mt-2 font-display text-3xl text-foreground">{f.name || "Template"}</h1></div>
        <div className="flex flex-wrap gap-2">
          <button onClick={async () => { if (!(await appConfirm("Delete this template?"))) return; const { error } = await supabase.from("mkt_templates").delete().eq("id", id); if (error) { toast.error("The template could not be deleted."); return; } qc.invalidateQueries({ queryKey: ["admin"] }); navigate({ to: "/admin/marketing/templates" }); }} className="btn-outline-light text-destructive"><Trash2 className="size-4" /></button>
          <button onClick={async () => { if (!(await save())) return; const cid = await createCampaign({ name: f.name, subject: f.subject, design }); navigate({ to: "/admin/marketing/campaigns/$id", params: { id: cid } }); }} className="btn-outline-light"><Send className="size-4" /> Use in campaign</button>
          <button onClick={save} className="btn-gold"><Save className="size-4" /> Save template</button>
        </div>
      </div>
      <Panel className="mb-6 grid gap-4 p-6 md:grid-cols-4">
        <label><span className={lbl}>Template name</span><input className={input} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label><span className={lbl}>Category</span><input className={input} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} /></label>
        <label><span className={lbl}>Default subject</span><input className={input} value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></label>
        <label><span className={lbl}>Preview text</span><input className={input} value={design.preheader} onChange={(e) => setDesign({ ...design, preheader: e.target.value })} /></label>
        <p className="text-xs text-muted-foreground/50 md:col-span-4">Personal tags you can type anywhere: {MERGE_TAGS.join(" ")}. An unsubscribe link and your company address are added to every campaign automatically.</p>
      </Panel>
      <EmailDesigner design={design} setDesign={setDesign} sample={SAMPLE_CONTACT} subject={f.subject} />
    </div>
  );
}
