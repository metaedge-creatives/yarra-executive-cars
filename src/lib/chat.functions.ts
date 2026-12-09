import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { bookingSchema } from "./booking-schema";
import { assistantMayReply, chatTopics, requestsHuman, suspiciousAddress } from "./chat-policy";

const Auth = z.object({ id: z.string().uuid(), token: z.string().uuid() });
export const chatStartSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(200),
  phone: z.string().trim().regex(/^[+()\d\s-]{6,30}$/, "Please enter a valid phone number"),
  topic: z.enum(chatTopics),
});

async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}
async function saveMessage(db: Awaited<ReturnType<typeof admin>>, session_id: string, role: string, content: string) {
  const { error } = await db.from("chat_messages").insert({ session_id, role, content });
  if (error) { console.error("chat message save failed", error.code); throw new Error("Your chat message could not be saved. Please try again later."); }
}
async function load(id: string, token: string) {
  const db = await admin();
  const { data, error } = await db.from("chat_sessions").select("*").eq("id", id).eq("token", token).maybeSingle();
  if (error) throw new Error("Chat could not be loaded. Please try again later.");
  if (!data) throw new Error("Chat not found");
  return { db, s: data };
}

export const startChat = createServerFn({ method: "POST" })
  .inputValidator((d) => ({ ...chatStartSchema.parse(d), captchaToken: z.string().max(4096).optional().parse((d as { captchaToken?: unknown })?.captchaToken) }))
  .handler(async ({ data: { captchaToken, topic, ...data } }) => {
    await (await import("./captcha.server")).verifyCaptcha("chat", captchaToken);
    const db = await admin();
    const { data: s, error } = await db.from("chat_sessions").insert({ ...data, status: "waiting", admin_unread: true }).select("id,token").single();
    if (error || !s) { console.error("startChat failed", error); throw new Error("Could not start chat"); }
    await saveMessage(db, s.id, "system", `${topic}. Hi ${data.name.split(" ")[0]}, how can we help?`);
    try { const n = await import("./notify.server"); await n.sendEvent("chat_started", "admin", { name: data.name, email: data.email, phone: data.phone ?? "-", message: "", link: "/admin/chats?id=" + s.id }, s.id); } catch (e) { console.error("chat email failed", e); }
    return { id: s.id, token: s.token };
  });

export const getChat = createServerFn({ method: "POST" })
  .inputValidator((d) => Auth.parse(d))
  .handler(async ({ data }) => {
    const { db, s } = await load(data.id, data.token);
    const { data: msgs, error } = await db.from("chat_messages").select("id,role,content,created_at").eq("session_id", s.id).order("created_at");
    if (error) throw new Error("Messages could not be loaded. Please try again later.");
    return { status: s.status, messages: msgs ?? [] };
  });

export const sendChat = createServerFn({ method: "POST" })
  .inputValidator((d) => Auth.extend({ content: z.string().trim().min(1).max(2000) }).parse(d))
  .handler(async ({ data }) => {
    const { db, s } = await load(data.id, data.token);
    if (s.status === "closed") throw new Error("This chat has ended");
    await saveMessage(db, s.id, "visitor", data.content);
    await db.from("chat_sessions").update({ last_message_at: new Date().toISOString(), admin_unread: true }).eq("id", s.id);
    // The assistant answers until a team member takes over the chat.
    if (assistantMayReply(s.status) && requestsHuman(data.content)) {
      await db.from("chat_sessions").update({ status: "human", admin_unread: true }).eq("id", s.id);
      await saveMessage(db, s.id, "system", "Your request is with our team. Automatic replies are paused.");
      return { ok: true };
    }
    if (assistantMayReply(s.status) && suspiciousAddress(data.content)) {
      await saveMessage(db, s.id, "assistant", "Is this the actual travel address? Please confirm the full address, including the suburb or airport.");
      return { ok: true };
    }
    if (assistantMayReply(s.status)) {
      try {
        const { data: msgs, error } = await db.from("chat_messages").select("role,content").eq("session_id", s.id).in("role", ["visitor", "assistant"]).order("created_at");
        if (error) throw new Error("Chat history could not be loaded. Please try again later.");
        const { aiReply } = await import("./chat-ai.server");
        const reply = await aiReply(msgs ?? []);
        const { s: current } = await load(data.id, data.token);
        if (reply && assistantMayReply(current.status)) await saveMessage(db, s.id, "assistant", reply);
      } catch (e) { console.error("chat assistant failed", e); return { ok: true, assistantError: e instanceof Error ? e.message : "The assistant could not reply. Please try again later." }; }
    }
    return { ok: true };
  });

export const chatAction = createServerFn({ method: "POST" })
  .inputValidator(d => Auth.extend({ action: z.enum(["human", "close"]) }).parse(d))
  .handler(async ({ data }) => {
    const { db, s } = await load(data.id, data.token);
    if (s.status === "closed") return { ok: true };
    const status = data.action === "close" ? "closed" : "human";
    const { error } = await db.from("chat_sessions").update({ status, admin_unread: true }).eq("id", s.id);
    if (error) throw new Error("Could not update chat. Please try again.");
    await saveMessage(db, s.id, "system", status === "closed" ? "Chat ended. Thank you for contacting Yarra." : "Your request is with our team. Automatic replies are paused.");
    return { ok: true };
  });

export const chatBook = createServerFn({ method: "POST" })
  .inputValidator(d => Auth.extend({ booking: z.unknown(), addressesConfirmed: z.literal(true) }).parse(d))
  .handler(async ({ data }) => {
    const { db, s } = await load(data.id, data.token);
    if (s.status === "closed") throw new Error("This chat has ended.");
    const fields = data.booking && typeof data.booking === "object" ? data.booking : {};
    const booking = bookingSchema.parse({ ...fields, name: s.name, email: s.email, phone: s.phone });
    if ([booking.pickup, booking.destination, ...booking.stops].some(suspiciousAddress)) throw new Error("Please replace the sample address with your actual travel address.");
    const result = await (await import("./booking-save.server")).saveBookingRequest(booking, "chat", s.id);
    try { await saveMessage(db, s.id, "system", `Booking request ${result.reference} received. Our team will confirm availability and fare. This is not a confirmed reservation.${result.payment ? ` ${result.payment.title}: ${result.payment.rows.map(([k, v]) => `${k} ${v}`).join(", ")}.` : ""}${result.payidToken ? ` After paying, upload your receipt here: https://yarraexecutivecars.com/payment/${result.payidToken}` : ""}`); }
    catch { return { ...result, chatNoticeError: "Your booking request was received, but the chat confirmation could not be saved." }; }
    return result;
  });
