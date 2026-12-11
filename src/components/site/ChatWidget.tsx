import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { MessageCircle, Send, X } from "lucide-react";
import { chatAction, chatStartSchema, getChat, sendChat, startChat } from "@/lib/chat.functions";
import { useCaptcha } from "@/components/site/Captcha";
import { Button } from "@/components/ui/button";
import { chatTopics } from "@/lib/chat-policy";
import { ChatBooking } from "./ChatBooking";
import { chatTime } from "@/lib/chat-time";


type Msg = { id: string; role: string; content: string; created_at: string };
const KEY = "yarra-chat";
const field = "w-full rounded-xl border border-border bg-background px-4 py-3 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-primary";

export function ChatWidget() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [auth, setAuth] = useState<{ id: string; token: string } | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [status, setStatus] = useState("waiting");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", topic: "" });
  const [bookingOpen, setBookingOpen] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const start = useServerFn(startChat), get = useServerFn(getChat), send = useServerFn(sendChat);
  const action = useServerFn(chatAction);
  const captcha = useCaptcha("chat");

  useEffect(() => { try { const v = localStorage.getItem(KEY); if (v) setAuth(JSON.parse(v)); } catch { /* ignore */ } }, []);
  async function refresh(a = auth) {
    if (!a) return;
    try { const r = await get({ data: a }); setMsgs(r.messages); setStatus(r.status); }
    catch (error) {
      if (error instanceof Error && error.message === "Chat not found") { localStorage.removeItem(KEY); setAuth(null); setMsgs([]); }
      else setErr("Messages could not refresh. Your chat is still saved; please try again later.");
    }
  }
  useEffect(() => {
    if (!open || !auth) return;
    void refresh();
    const t = setInterval(() => void refresh(), 4000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, auth]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs.length]);

  if (path.startsWith("/admin") || path.startsWith("/trip/") || path === "/driver" || path === "/account" || path === "/auth" || path === "/admin-login" || path === "/reset-password") return null;

  async function begin(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    const parsed = chatStartSchema.safeParse(form);
    if (!parsed.success) { setErr(parsed.error.issues[0]?.message ?? "Please check your details."); return; }
    if (captcha.enabled && !captcha.token) { setErr("Please complete the security check."); return; }
    setBusy(true);
    try { const a = await start({ data: { ...parsed.data, captchaToken: captcha.token } }); localStorage.setItem(KEY, JSON.stringify(a)); setAuth(a); await refresh(a); }
    catch (e) { captcha.reset(); setErr(e instanceof Error && /security/i.test(e.message) ? e.message : "Chat could not start. Please try again."); }
    setBusy(false);
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (!auth || !text.trim() || busy) return;
    const content = text.trim(); setText(""); setErr("");
    setMsgs((m) => [...m, { id: "tmp" + Date.now(), role: "visitor", content, created_at: new Date().toISOString() }]);
    setBusy(true);
    try { const result = await send({ data: { ...auth, content } }); if ("assistantError" in result && result.assistantError) setErr(result.assistantError); } catch { setErr("Message failed. Please try again."); }
    await refresh(); setBusy(false);
  }
  function newChat() { localStorage.removeItem(KEY); setAuth(null); setMsgs([]); setStatus("waiting"); setBookingOpen(false); }
  async function changeStatus(value: "human" | "close") { if (!auth || busy) return; setBusy(true); setErr(""); try { await action({ data: { ...auth, action: value } }); setBookingOpen(false); await refresh(); } catch { setErr("Could not update chat. Please try again."); } finally { setBusy(false); } }
  const label = status === "human" ? "Waiting for our team" : status === "closed" ? "Chat ended" : "Yarra assistant";

  return (
    <>
      <div className="fixed bottom-5 right-5 z-50">
        <Button size="icon" onClick={() => setOpen((o) => !o)} aria-label={open ? "Minimise chat" : "Open live chat"}
          className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30">
          {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
        </Button>
      </div>
      {open && (
        <div role="dialog" aria-label="Live chat" className="fixed bottom-24 right-5 z-50 flex h-[min(560px,calc(100vh-8rem))] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl border border-border bg-card text-foreground shadow-2xl">
          <div className="flex items-center gap-3 bg-primary px-5 py-4 text-primary-foreground">
            <img src="/favicon.svg" alt="" className="size-9 rounded-full bg-background p-1" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Yarra Live Chat</p>
              <p className="truncate text-sm opacity-85">{auth ? label : "Tell us a little about you to begin"}</p>
            </div>
            <Button size="icon" variant="ghost" aria-label="Minimise chat" onClick={() => setOpen(false)} className="shrink-0 text-primary-foreground"><X /></Button>
          </div>
          {!auth ? (
            <form onSubmit={begin} noValidate className="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
              <p className="text-base text-muted-foreground">Before we start, please share your details so our team can follow up.</p>
              <fieldset><legend className="mb-2 text-base font-medium">How can we help?</legend><div className="grid grid-cols-2 gap-2">{chatTopics.map(topic => <Button key={topic} type="button" variant={form.topic === topic ? "default" : "outline"} aria-pressed={form.topic === topic} className="h-auto min-h-11 whitespace-normal px-2 text-sm" onClick={() => setForm({ ...form, topic })}>{topic}</Button>)}</div></fieldset>
              {(["name", "email", "phone"] as const).map((k) => (
                <label key={k} className="block">
                  <span className="sr-only">{k}</span>
                  <input required type={k === "email" ? "email" : k === "phone" ? "tel" : "text"} autoComplete={k === "name" ? "name" : k === "email" ? "email" : "tel"}
                    placeholder={k === "name" ? "Full name" : k === "email" ? "Email address" : "Phone number"}
                    value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className={field} />
                </label>
              ))}
              {captcha.widget}
              {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
              <Button disabled={busy} className="mt-2 min-h-11">{busy ? "Starting..." : "Start chat"}</Button>
            </form>
          ) : (
            <>
              {status !== "closed" && <div className="flex flex-wrap gap-1 border-b border-border px-3 py-2"><Button size="sm" variant="outline" disabled={busy} onClick={() => setBookingOpen(o => !o)}>Book a journey</Button>{status !== "human" && <Button size="sm" variant="ghost" disabled={busy} onClick={() => void changeStatus("human")}>Talk to our team</Button>}<Button size="sm" variant="ghost" disabled={busy} onClick={() => void changeStatus("close")}>End chat</Button></div>}
              {bookingOpen && status !== "closed" ? <div className="flex-1 overflow-y-auto"><ChatBooking auth={auth} onDone={(notice) => { setBookingOpen(false); if (notice) setErr(notice); void refresh(); }} onCancel={() => setBookingOpen(false)} /></div> : <>
              <div className="flex-1 space-y-3 overflow-y-auto bg-secondary/40 p-4">
                {msgs.map((m) => m.role === "system" ? (
                  <p key={m.id} className="break-words rounded-2xl bg-background px-4 py-3 text-center text-sm text-muted-foreground">{m.content.split(/(https:\/\/yarraexecutivecars\.com\/payment\/[0-9a-f-]{36})/).map((part, i) => i % 2 ? <a key={i} href={part.replace("https://yarraexecutivecars.com", "")} target="_blank" rel="noreferrer" className="font-medium text-primary underline">Upload your receipt</a> : part)}{chatTime(m.created_at) && <time dateTime={m.created_at} className="mt-1 block text-xs">{chatTime(m.created_at)}</time>}</p>
                ) : (
                  <div key={m.id} className={`flex ${m.role === "visitor" ? "justify-end" : "justify-start"}`}>
                    <div className={`min-w-0 max-w-[85%] break-words whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-base ${m.role === "visitor" ? "bg-primary text-primary-foreground" : "border border-border bg-background"}`}>
                      {m.role === "admin" && <span className="mb-0.5 block text-xs font-semibold uppercase tracking-wider text-primary">Yarra team</span>}
                      {m.content}
                      {chatTime(m.created_at) && <time dateTime={m.created_at} className="mt-1 block text-right text-xs opacity-80">{chatTime(m.created_at)}</time>}
                    </div>
                  </div>
                ))}
                {busy && status !== "human" && <p role="status" className="text-sm text-muted-foreground">Yarra assistant is replying...</p>}
                <div ref={end} />
              </div>
              {err && <p role="alert" className="px-4 pt-2 text-sm text-destructive">{err}</p>}
              {status === "closed" ? (
                <Button onClick={newChat} className="m-4 min-h-11">Start a new chat</Button>
              ) : (
                <form onSubmit={submit} className="flex gap-2 border-t border-border p-3">
                  <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your message..." maxLength={2000} aria-label="Message" className="min-w-0 flex-1 rounded-full border border-border bg-background px-4 py-2.5 text-base outline-none focus:border-primary" />
                  <Button size="icon" disabled={busy || !text.trim()} aria-label="Send" className="size-11 shrink-0 rounded-full"><Send className="size-4" /></Button>
                </form>
              )}
              </>}
            </>
          )}
        </div>
      )}
    </>
  );
}
