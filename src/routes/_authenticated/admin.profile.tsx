import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Save, CheckCircle2, KeyRound, Mail, Eye, EyeOff, Camera, Trash2 } from "lucide-react";
import { fileToCompressedDataUrl } from "@/lib/image-utils";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle, Panel } from "@/components/admin/ui";

export const Route = createFileRoute("/_authenticated/admin/profile")({ head: () => ({ meta: [{ title: "Profile | Yarra Admin" },{ name: "description", content: "Private Yarra Executive Cars profile management." },{ property: "og:title", content: "Profile | Yarra Admin" },{ property: "og:description", content: "Private Yarra Executive Cars profile management." },{ property: "og:type", content: "website" },{ name: "twitter:card", content: "summary" },{ name: "robots", content: "noindex, nofollow" }] }), component: Profile });

function Pw({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [show, setShow] = useState(false);
  return (
    <label className="block"><span className="admin-label">{label}</span>
      <div className="relative">
        <input type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} className="admin-input" style={{ paddingRight: 48 }} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)" }} className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary">{show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}</button>
      </div>
    </label>
  );
}

function Profile() {
  const qc = useQueryClient();
  const user = useQuery({ queryKey: ["admin", "me"], queryFn: async () => (await supabase.auth.getUser()).data.user });
  const uid = user.data?.id;
  const prof = useQuery({ enabled: !!uid, queryKey: ["admin", "profile", uid], queryFn: async () => (await supabase.from("profiles").select("*").eq("id", uid ?? "").maybeSingle()).data });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [email, setEmail] = useState("");
  const [emailMsg, setEmailMsg] = useState("");
  const [pw, setPw] = useState({ cur: "", a: "", b: "" });
  const [pwMsg, setPwMsg] = useState("");
  useEffect(() => { if (prof.data) { setName(prof.data.full_name); setPhone(prof.data.phone ?? ""); } }, [prof.data]);
  useEffect(() => { if (user.data?.email) setEmail(user.data.email); }, [user.data?.email]);

  async function save() {
    if (!uid) return;
    const { error } = await supabase.from("profiles").upsert({ id: uid, full_name: name.trim(), phone: phone.trim() || null, updated_at: new Date().toISOString() });
    setMsg(error ? error.message : "Saved");
    qc.invalidateQueries({ queryKey: ["admin", "profile"] });
    setTimeout(() => setMsg(""), 2500);
  }
  async function setAvatar(url: string | null) {
    if (!uid) return;
    const { error } = await supabase.from("profiles").upsert({ id: uid, full_name: name.trim(), avatar_url: url, updated_at: new Date().toISOString() });
    setMsg(error ? error.message : url ? "Photo updated" : "Photo removed");
    qc.invalidateQueries({ queryKey: ["admin"] });
    setTimeout(() => setMsg(""), 2500);
  }
  async function pickAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; e.target.value = "";
    if (!f) return;
    try { await setAvatar(await fileToCompressedDataUrl(f, 320, 0.85)); } catch (err) { setMsg((err as Error).message); }
  }
  async function changeEmail(e: React.FormEvent) {
    e.preventDefault();
    const v = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return setEmailMsg("Enter a valid email.");
    if (v === user.data?.email) return setEmailMsg("This is already your email.");
    const { error } = await supabase.auth.updateUser({ email: v }, { emailRedirectTo: `${window.location.origin}/auth` });
    setEmailMsg(error ? error.message : "Confirmation link sent. Open it from your new (and old) inbox to finish the change.");
  }
  async function changePw(e: React.FormEvent) {
    e.preventDefault();
    if (!user.data?.email) return;
    if (pw.a.length < 8) return setPwMsg("Password must be at least 8 characters.");
    if (pw.a !== pw.b) return setPwMsg("Passwords do not match.");
    const check = await supabase.auth.signInWithPassword({ email: user.data.email, password: pw.cur });
    if (check.error) return setPwMsg("Current password is incorrect.");
    const { error } = await supabase.auth.updateUser({ password: pw.a, current_password: pw.cur } as never);
    setPwMsg(error ? error.message : "Password updated.");
    if (!error) setPw({ cur: "", a: "", b: "" });
  }

  return (
    <div>
      <PageTitle eyebrow="Account" title="Profile" />
      <div className="grid max-w-5xl gap-6 lg:grid-cols-2">
        <Panel className="space-y-4 p-8">
          <div className="flex items-center gap-5">
            <label className="group relative cursor-pointer" title="Upload photo">
              {prof.data?.avatar_url ? <img src={prof.data.avatar_url} alt="" className="size-20 rounded-full object-cover ring-2 ring-primary/40" /> : <span className="grid size-20 place-items-center rounded-full bg-primary text-primary-foreground font-display text-2xl text-foreground">{(name || user.data?.email || "A").charAt(0).toUpperCase()}</span>}
              <span className="absolute inset-0 grid place-items-center rounded-full bg-foreground/45 opacity-0 transition-opacity duration-500 group-hover:opacity-100"><Camera className="size-5 text-foreground" /></span>
              <input type="file" accept="image/*" onChange={pickAvatar} className="hidden" />
            </label>
            <div className="space-y-1.5"><p className="text-foreground">{name || "Administrator"}</p><p className="text-xs text-muted-foreground/55">{user.data?.email}</p>
              <div className="flex gap-3 text-xs"><label className="cursor-pointer text-primary hover:text-primary">Upload photo<input type="file" accept="image/*" onChange={pickAvatar} className="hidden" /></label>{prof.data?.avatar_url && <Button variant="ghost" onClick={() => setAvatar(null)} className="flex items-center gap-1 text-muted-foreground/55 hover:text-destructive"><Trash2 className="size-3" /> Remove</Button>}</div>
            </div>
          </div>
          <label className="block"><span className="admin-label">Display name</span><input value={name} onChange={(e) => setName(e.target.value)} className="admin-input" /></label>
          <label className="block"><span className="admin-label">Phone</span><input value={phone} onChange={(e) => setPhone(e.target.value)} className="admin-input" /></label>
          <div className="flex items-center gap-3"><Button variant="ghost" onClick={save} className="btn-gold"><Save className="size-4" /> Save profile</Button>{msg && <span className="inline-flex items-center gap-1 text-sm text-primary"><CheckCircle2 className="size-4" />{msg}</span>}</div>
        </Panel>
        <Panel className="p-8">
          <form onSubmit={changeEmail} className="space-y-4">
            <p className="flex items-center gap-2 font-display text-sm uppercase tracking-[0.18em] text-foreground"><Mail className="size-4 text-primary" /> Change login email</p>
            <label className="block"><span className="admin-label">Email</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="admin-input" /></label>
            {emailMsg && <p className="text-sm text-muted-foreground/70">{emailMsg}</p>}
            <Button variant="ghost" className="btn-outline-light">Update email</Button>
          </form>
        </Panel>
        <Panel className="p-8 lg:col-span-2">
          <form onSubmit={changePw} className="grid gap-4 sm:grid-cols-3">
            <p className="flex items-center gap-2 font-display text-sm uppercase tracking-[0.18em] text-foreground sm:col-span-3"><KeyRound className="size-4 text-primary" /> Change password</p>
            <Pw label="Current password" value={pw.cur} onChange={(v) => setPw({ ...pw, cur: v })} />
            <Pw label="New password" value={pw.a} onChange={(v) => setPw({ ...pw, a: v })} />
            <Pw label="Confirm password" value={pw.b} onChange={(v) => setPw({ ...pw, b: v })} />
            <div className="flex items-center gap-3 sm:col-span-3"><Button variant="ghost" className="btn-gold">Update password</Button>{pwMsg && <p className="text-sm text-muted-foreground/70">{pwMsg}</p>}</div>
          </form>
        </Panel>
      </div>
    </div>
  );
}
