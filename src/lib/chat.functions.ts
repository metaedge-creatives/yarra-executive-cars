import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Auth = z.object({ id: z.string().uuid(), token: z.string().uuid() });
export const chatStartSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(200),
  phone: z.string().trim().regex(/^[+()\d\s-]{6,30}$/, "Please enter a valid phone number"),
});

async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}
async function load(id: string, token: string) {
  const db = await admin();
  const { data } = await db.from("chat_sessions").select("*").eq("id", id).eq("token", token).maybeSingle();
  if (!data) throw new Error("Chat not found");
  return { db, s: data };
}

export const startChat = createServerFn({ method: "POST" })
  .inputValidator((d) => ({ ...chatStartSchema.parse(d), captchaToken: z.string().max(4096).optional().parse((d as { captchaToken?: unknown })?.captchaToken) }))
  .handler(async ({ data: { captchaToken, ...data } }) => {
    await (await import("./captcha.server")).verifyCaptcha("chat", captchaToken);
    const db = await admin();
    const { data: s, error } = await db.from("chat_sessions").insert({ ...data, status: "waiting", admin_unread: true }).select("id,token").single();
    if (error || !s) { console.error("startChat failed", error); throw new Error("Could not start chat"); }
    await db.from("chat_messages").insert({ session_id: s.id, role: "system", content: `Hi ${data.name.split(" ")[0]}, thanks for reaching out. Ask me anything about our chauffeur services, or a Yarra team member will join shortly.` });
    try { const n = await import("./notify.server"); await n.sendEvent("chat_started", "admin", { name: data.name, email: data.email, phone: data.phone ?? "-", message: "", link: "/admin/chats?id=" + s.id }, s.id); } catch (e) { console.error("chat email failed", e); }
    return { id: s.id, token: s.token };
  });

export const getChat = createServerFn({ method: "POST" })
  .inputValidator((d) => Auth.parse(d))
  .handler(async ({ data }) => {
    const { db, s } = await load(data.id, data.token);
    const { data: msgs } = await db.from("chat_messages").select("id,role,content,created_at").eq("session_id", s.id).order("created_at");
    return { status: s.status, messages: msgs ?? [] };
  });

export const sendChat = createServerFn({ method: "POST" })
  .inputValidator((d) => Auth.extend({ content: z.string().trim().min(1).max(2000) }).parse(d))
  .handler(async ({ data }) => {
    const { db, s } = await load(data.id, data.token);
    if (s.status === "closed") throw new Error("This chat has ended");
    await db.from("chat_messages").insert({ session_id: s.id, role: "visitor", content: data.content });
    await db.from("chat_sessions").update({ last_message_at: new Date().toISOString(), admin_unread: true }).eq("id", s.id);
    // The assistant answers until a team member takes over the chat.
    if (s.status !== "human") {
      try {
        const { data: msgs } = await db.from("chat_messages").select("role,content").eq("session_id", s.id).in("role", ["visitor", "assistant"]).order("created_at");
        const { aiReply } = await import("./chat-ai.server");
        const reply = await aiReply(msgs ?? []);
        if (reply) await db.from("chat_messages").insert({ session_id: s.id, role: "assistant", content: reply });
      } catch (e) { console.error("chat assistant failed", e); }
    }
    return { ok: true };
  });
