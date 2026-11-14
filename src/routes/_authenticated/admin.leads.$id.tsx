import { Button } from "@/components/ui/button";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowLeft, Mail, Phone, Trash2, CalendarPlus, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle, Panel, Empty, fmtDate } from "@/components/admin/ui";
import { LEAD_STAGES, money, cap } from "@/lib/admin-data";
import { appAlert, appConfirm, appPrompt } from "@/components/ui/app-dialog";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/leads/$id")({ head: () => ({ meta: [{ title: "Leads Detail | Yarra Admin" },{ name: "description", content: "Private Yarra Executive Cars leads detail management." },{ property: "og:title", content: "Leads Detail | Yarra Admin" },{ property: "og:description", content: "Private Yarra Executive Cars leads detail management." },{ property: "og:type", content: "website" },{ name: "twitter:card", content: "summary" },{ name: "robots", content: "noindex, nofollow" }] }), component: LeadDetail });

function LeadDetail() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const lead = useQuery({ queryKey: ["admin", "lead", id], queryFn: async () => {const {data,error}=await supabase.from("leads").select("*").eq("id",id).maybeSingle();if(error)throw error;return data;} });
  const acts = useQuery({ queryKey: ["admin", "lead_acts", id], queryFn: async () => {const {data,error}=await supabase.from("lead_activities").select("*").eq("lead_id",id).order("created_at",{ascending:false});if(error)throw error;return data??[];} });
  const bookings = useQuery({ queryKey: ["admin", "lead_bookings", id], queryFn: async () => {const {data,error}=await supabase.from("bookings").select("*").eq("lead_id",id);if(error)throw error;return data??[];} });
  const [note, setNote] = useState("");
  const [value, setValue] = useState("0");
  useEffect(() => { if (lead.data) setValue(String(lead.data.estimated_value)); }, [lead.data]);

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });
  const l = lead.data;
  if (lead.isLoading) return <Empty text="Loading…" />;
  if(lead.isError || acts.isError || bookings.isError) return <p role="alert">Lead details could not be loaded. Please refresh.</p>;
  if (!l) return <Empty text="Lead not found." />;

  async function log(kind: string, body: string) {
    const {error}=await supabase.from("lead_activities").insert({ lead_id: id, kind, body });
    if(error) throw error;
  }
  async function setStage(s: string) {
    try{const {error}=await supabase.from("leads").update({ status: s, updated_at: new Date().toISOString() }).eq("id", id);if(error)throw error;
    await log("stage", `Stage changed to ${cap(s)}`);refresh();}catch(e){toast.error(e instanceof Error?e.message:"Stage could not be saved.");}
  }
  async function saveValue() {
    const {error}=await supabase.from("leads").update({ estimated_value: Number(value) || 0 }).eq("id", id);
    if(error) return void toast.error(error.message);refresh();
  }
  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim()) return;
    try{await log("note", note.trim());setNote("");refresh();}catch(e){toast.error(e instanceof Error?e.message:"Note could not be saved.");}
  }
  async function convert() {
    if (!l?.email) return void appAlert("Add the customer email before converting this lead.");
    const { data, error } = await supabase.from("bookings").insert({ name: l.name, email: l.email, phone: l.phone, service: l.service, notes: l.notes, fare: Number(l.estimated_value) || null, status: "new",lead_id:id }).select("id").single();
    if(error) return void toast.error(error.message);
    if (data) {
      const won=await supabase.from("leads").update({ status: "won" }).eq("id", id);
      if(won.error) toast.warning("Booking created, but lead status could not be saved.");
      try{await log("booking", "Converted to a booking");}catch{toast.warning("Booking created, but activity could not be saved.");}
      void navigate({to:"/admin/bookings/$id",params:{id:data.id}});
    }
    refresh();
  }
  async function remove() {
    if (!(await appConfirm("Delete this lead?"))) return;
    const {error}=await supabase.from("leads").delete().eq("id", id);
    if(error) return void toast.error(error.message);
    refresh();
    navigate({ to: "/admin/leads" });
  }

  return (
    <div>
      <Link to="/admin/leads" className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground/60 hover:text-primary"><ArrowLeft className="size-4" /> All leads</Link>
      <PageTitle eyebrow={`Lead · ${cap(l.source)}`} title={l.name} action={
        <div className="flex gap-2">
          <Button variant="ghost" onClick={convert} className="btn-gold"><CalendarPlus className="size-4" /> Convert to booking</Button>
          <Button variant="ghost" onClick={remove} className="inline-flex items-center gap-2 px-3 text-sm text-destructive hover:underline"><Trash2 className="size-4" /> Delete</Button>
        </div>
      } />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-6">
          <Panel className="p-6">
            <p className="admin-label">Contact</p>
            <div className="mt-3 space-y-2 text-sm">
              {l.email && <a href={`mailto:${l.email}`} className="flex items-center gap-3 hover:text-primary"><Mail className="size-4 text-primary" />{l.email}</a>}
              {l.phone && <a href={`tel:${l.phone}`} className="flex items-center gap-3 hover:text-primary"><Phone className="size-4 text-primary" />{l.phone}</a>}
              <p className="text-xs text-muted-foreground/50">Received {fmtDate(l.created_at)}</p>
            </div>
            {l.service && <><p className="admin-label mt-5">Enquiry</p><p className="mt-1 text-foreground">{l.service}</p></>}
            {l.notes && <p className="mt-3 whitespace-pre-wrap rounded-lg border border-primary/15 p-4 text-sm text-muted-foreground/80">{l.notes}</p>}
          </Panel>
          <Panel className="p-6">
            <p className="admin-label">Change stage</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {LEAD_STAGES.map((s) => <Button variant="ghost" key={s} onClick={() => setStage(s)} className={`rounded-full border px-4 py-2 text-xs uppercase tracking-widest transition-all duration-500 ${l.status === s ? "border-primary bg-primary text-primary-foreground" : "border-primary/25 text-muted-foreground/70 hover:border-primary/60"}`}>{s}</Button>)}
            </div>
            <label className="mt-5 block"><span className="admin-label">Estimated value (AUD)</span>
              <div className="flex gap-2"><input type="number" value={value} onChange={(e) => setValue(e.target.value)} onBlur={saveValue} className="admin-input" /></div>
            </label>
            <p className="mt-2 text-xs text-muted-foreground/50">Current: {money(l.estimated_value)}</p>
          </Panel>
          <Panel className="p-6">
            <p className="admin-label">Linked bookings</p>
            {(bookings.data ?? []).length === 0 ? <p className="mt-2 text-sm text-muted-foreground/50">None yet.</p> : (bookings.data ?? []).map((b) => (
              <Link key={b.id} to="/admin/bookings" className="mt-2 block rounded-lg border border-primary/15 p-3 text-sm hover:border-primary/40">{b.pickup || b.service || "Booking"} · <span className="uppercase text-xs text-primary">{b.status}</span></Link>
            ))}
          </Panel>
        </div>
        <Panel className="p-6">
          <p className="admin-label">Activity timeline</p>
          <form onSubmit={addNote} className="mt-3 flex gap-2">
            <input placeholder="Add a note, call summary…" value={note} onChange={(e) => setNote(e.target.value)} className="admin-input !mt-0" />
            <Button variant="ghost" className="btn-gold shrink-0"><Send className="size-4" /></Button>
          </form>
          <ol className="mt-6 space-y-4 border-l border-primary/25 pl-5">
            {(acts.data ?? []).map((a) => (
              <li key={a.id} className="relative">
                <span className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full bg-primary" />
                <p className="text-sm text-foreground">{a.body}</p>
                <p className="text-[0.65rem] uppercase tracking-widest text-muted-foreground/45">{a.kind} · {fmtDate(a.created_at)}</p>
              </li>
            ))}
            <li className="relative"><span className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full bg-muted/40" /><p className="text-sm text-muted-foreground/70">Lead created</p><p className="text-[0.65rem] uppercase tracking-widest text-muted-foreground/45">{fmtDate(l.created_at)}</p></li>
          </ol>
        </Panel>
      </div>
    </div>
  );
}
