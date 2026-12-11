import { adminMeta } from "@/lib/admin-meta";
import { useServerFn } from "@tanstack/react-start";
import { sendTemplateTest } from "@/lib/template-test.functions";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowLeft, RotateCcw, Save, Send, Trash2, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Panel } from "@/components/admin/ui";
import { EmailDesigner, inputCls as input, lblCls as lbl } from "@/components/admin/EmailDesigner";
import { parseDesign, newBlock, SAMPLE_DATA, DEFAULT_STYLE, type EmailDesign } from "@/lib/email-design";
import { BUILTINS } from "@/lib/email-builtins";
import { appAlert, appConfirm, appPrompt } from "@/components/ui/app-dialog";

export const Route = createFileRoute("/_authenticated/admin/email-center/$id")({ head: () => adminMeta("Email template editor"), component: Editor });

function Editor() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data: tpl } = useQuery({
    queryKey: ["admin", "email_template", id],
    queryFn: async () => (await supabase.from("email_templates").select("*").eq("id", id).maybeSingle()).data,
  });
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [design, setDesign] = useState<EmailDesign | null>(null);
  const [testTo, setTestTo] = useState("");
  const sendTest = useServerFn(sendTemplateTest);
  const [sendingTest, setSendingTest] = useState(false);
  const [testMessage, setTestMessage] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (tpl) { setName(tpl.name); setSubject(tpl.subject); setDesign(parseDesign(tpl.body)); }
  }, [tpl]);

  if (!design) return <p className="py-20 text-center text-sm text-muted-foreground/50">Loading…</p>;

  async function testTemplate() {
    if (sendingTest || !design) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testTo.trim())) { setTestMessage("Enter a valid recipient email address."); return; }
    setSendingTest(true); setTestMessage("");
    try {
      const result = await sendTest({ data: { to: testTo.trim(), subject, body: JSON.stringify(design) } });
      setTestMessage(result.ok ? "Test email accepted by Resend. Check the recipient inbox." : result.error);
      void qc.invalidateQueries({ queryKey: ["admin", "email_log"] });
    } catch (error) { setTestMessage(error instanceof Error ? error.message : "Test email could not be sent."); }
    finally { setSendingTest(false); }
  }

  async function save() {
    if (!name.trim()) return void appAlert("Please give the template a name.");
    await supabase.from("email_templates").update({ name: name.trim(), subject, body: JSON.stringify(design) }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin"] });
    setSaved(true); setTimeout(() => setSaved(false), 2500);
  }
  async function resetDefault() {
    const b = BUILTINS[name];
    if (!(await appConfirm(b ? "Restore the original Yarra design for this template?" : "Reset to a blank Yarra design?"))) return;
    if (b) { setSubject(b.subject); setDesign(b.design()); }
    else setDesign({ v: 2, preheader: "", style: DEFAULT_STYLE, blocks: [newBlock("header"), newBlock("heading"), newBlock("text"), newBlock("footer")] });
  }
  async function remove() {
    if (!(await appConfirm("Delete this template?"))) return;
    await supabase.from("email_templates").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin"] });
    navigate({ to: "/admin/email-center" });
  }

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="font-display text-3xl text-foreground">{name || "Template"}</h1>
          <p className="mt-1 text-sm text-muted-foreground/60">Drag elements into the email, click any part to edit it, and check the preview.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {saved && <span className="inline-flex items-center gap-1.5 text-sm text-primary"><CheckCircle2 className="size-4" />Saved</span>}
          <Link to="/admin/email-center" className="btn-outline-light"><ArrowLeft className="size-4" /> Back</Link>
          <button onClick={resetDefault} className="btn-outline-light"><RotateCcw className="size-4" /> Default design</button>
          <button onClick={save} className="btn-gold"><Save className="size-4" /> Save template</button>
        </div>
      </div>

      <Panel className="mb-6 grid gap-4 p-6 md:grid-cols-3">
        <label><span className={lbl}>Template name</span><input className={input} value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label><span className={lbl}>Subject line</span><input className={input} value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
        <label><span className={lbl}>Preview text (inbox snippet)</span><input className={input} value={design.preheader} onChange={(e) => setDesign({ ...design, preheader: e.target.value })} /></label>
        <div className="md:col-span-3">
          <span className={lbl}>Send a test</span>
          <div className="flex gap-3">
            <input className={input} value={testTo} onChange={(e) => setTestTo(e.target.value)} placeholder="you@example.com" />
            <Button variant="outline" onClick={testTemplate} disabled={sendingTest} className="shrink-0"><Send className="size-4" />{sendingTest ? "Sending..." : "Send test"}</Button>
          </div>
          {testMessage && <p role="status" className="mt-2 text-sm text-muted-foreground">{testMessage}</p>}
        </div>
        <p className="text-xs text-muted-foreground/50 md:col-span-3">Placeholders: {"{{name}} {{email}} {{phone}} {{pickup}} {{dropoff}} {{date}} {{fare}} {{chauffeur}} {{vehicle}} {{number}} {{total}} {{amount}} {{due_date}}"}</p>
      </Panel>

      <EmailDesigner design={design} setDesign={setDesign} sample={SAMPLE_DATA} subject={subject} />
      <button onClick={remove} className="mt-6 inline-flex items-center gap-2 text-sm text-destructive hover:underline"><Trash2 className="size-4" /> Delete template</button>
    </div>
  );
}
