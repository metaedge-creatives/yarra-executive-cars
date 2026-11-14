import { createHmac } from "node:crypto";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { renderBlocks, fill } from "./email-design";
import { campaignDesign, contactData, resolveAudience, type Audience, type Campaign, type Contact } from "./marketing";

const secret = () => process.env["LOVABLE_CRON_SECRET"] || process.env["SUPABASE_URL"] || "gw";
export const signUrl = (sendId: string, url: string) => createHmac("sha256", secret()).update(sendId + "|" + url).digest("hex").slice(0, 24);

async function provider() {
  const { getProvider } = await import("./email-provider.server");
  const data = await getProvider();
  if (!data?.resend_api_key || !data.from_email) throw new Error("Email sending is not set up yet. Add your Resend details under Email marketing → Integrations.");
  return data;
}

async function companyLine() {
  const { data } = await supabaseAdmin.from("company_settings").select("company_name,address").eq("id", 1).maybeSingle();
  return [data?.company_name || "Goldwing Executive Cars", data?.address || "Melbourne, Victoria"].filter(Boolean).join(" · ");
}

export function renderFor(c: Campaign, contact: Pick<Contact, "first_name" | "last_name" | "email" | "company" | "unsub_token">, opts: { base: string; sendId?: string; company: string }) {
  const data = contactData(contact);
  const unsub = `${opts.base}/api/public/mkt/unsubscribe/${contact.unsub_token}`;
  const link = opts.sendId ? (u: string) => (/^https?:\/\//i.test(u) ? `${opts.base}/api/public/mkt/click/${opts.sendId}?u=${encodeURIComponent(u)}&s=${signUrl(opts.sendId!, u)}` : u) : undefined;
  const after = `<p style="font-family:Arial,sans-serif;font-size:11px;color:#9a8a65;line-height:1.7;margin:16px 0 0;text-align:center">${opts.company}<br/>You are receiving this email because you are a Goldwing client or subscriber.<br/><a href="${unsub}" style="color:#9a8a65">Unsubscribe</a></p>${opts.sendId ? `<img src="${opts.base}/api/public/mkt/open/${opts.sendId}" width="1" height="1" alt="" style="display:block;border:0" />` : ""}`;
  const html = renderBlocks({ ...campaignDesign(c), preheader: c.preheader || campaignDesign(c).preheader }, { ...data, unsubscribe_url: unsub }, { after, ...(link ? { link } : {}) });
  return { html, subject: fill(c.subject, data), unsub };
}

export async function sendTest(campaignId: string, to: string, base: string) {
  const { data: c } = await supabaseAdmin.from("mkt_campaigns").select("*").eq("id", campaignId).single();
  if (!c) throw new Error("Campaign not found");
  const p = await provider();
  const { html, subject } = renderFor(c, { first_name: "Test", last_name: "Recipient", email: to, company: "", unsub_token: "00000000-0000-0000-0000-000000000000" }, { base, company: await companyLine() });
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${p.resend_api_key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: `${c.from_name || p.from_name || "Goldwing"} <${p.from_email}>`, to: [to], subject: `[Test] ${subject}`, html, ...(c.reply_to ? { reply_to: c.reply_to } : {}) }),
  });
  if (!res.ok) throw new Error(`Email provider error [${res.status}]: ${await res.text()}`);
}

export async function queueCampaign(campaignId: string, base: string) {
  const { data: c } = await supabaseAdmin.from("mkt_campaigns").select("*").eq("id", campaignId).single();
  if (!c) throw new Error("Campaign not found");
  const [contacts, groups, members, leads, bookings] = await Promise.all([
    supabaseAdmin.from("mkt_contacts").select("*").limit(50000),
    supabaseAdmin.from("mkt_groups").select("*"),
    supabaseAdmin.from("mkt_group_members").select("group_id,contact_id").limit(100000),
    supabaseAdmin.from("leads").select("email,status").limit(50000),
    supabaseAdmin.from("bookings").select("email,created_at").limit(50000),
  ]);
  const list = resolveAudience(c.audience as Audience, { contacts: contacts.data ?? [], groups: groups.data ?? [], members: members.data ?? [], leads: leads.data ?? [], bookings: bookings.data ?? [] });
  if (!list.length) throw new Error("No subscribed contacts in this audience.");
  for (let i = 0; i < list.length; i += 500) {
    await supabaseAdmin.from("mkt_sends").upsert(list.slice(i, i + 500).map((x) => ({ campaign_id: c.id, contact_id: x.id, email: x.email })), { onConflict: "campaign_id,email", ignoreDuplicates: true });
  }
  await supabaseAdmin.from("mkt_campaigns").update({ status: "sending", base_url: base, total_recipients: list.length, error: null }).eq("id", c.id);
  return list.length;
}

/** Sends up to 50 queued emails for a campaign. Returns how many are still waiting. */
export async function sendBatch(campaignId: string) {
  const { data: c } = await supabaseAdmin.from("mkt_campaigns").select("*").eq("id", campaignId).single();
  if (!c || c.status !== "sending") return { remaining: 0, sent: 0 };
  const p = await provider();
  const company = await companyLine();
  const base = c.base_url || "https://goldwingexecutivecars.com.au";
  const { data: rows } = await supabaseAdmin.from("mkt_sends").select("id,email,contact_id,mkt_contacts(first_name,last_name,email,company,unsub_token,status)").eq("campaign_id", c.id).eq("status", "queued").limit(50);
  const batch = (rows ?? []).filter((r) => r.mkt_contacts && r.mkt_contacts.status === "subscribed");
  const skipped = (rows ?? []).filter((r) => !batch.includes(r)).map((r) => r.id);
  if (skipped.length) await supabaseAdmin.from("mkt_sends").update({ status: "skipped" }).in("id", skipped);
  if (batch.length) {
    const payload = batch.map((r) => {
      const { html, subject, unsub } = renderFor(c, r.mkt_contacts!, { base, sendId: r.id, company });
      return { from: `${c.from_name || p.from_name || "Goldwing"} <${p.from_email}>`, to: [r.email], subject, html, headers: { "List-Unsubscribe": `<${unsub}>` }, ...(c.reply_to ? { reply_to: c.reply_to } : {}) };
    });
    const res = await fetch("https://api.resend.com/emails/batch", { method: "POST", headers: { Authorization: `Bearer ${p.resend_api_key}`, "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const ids = batch.map((r) => r.id);
    if (!res.ok) {
      const err = `Email provider error [${res.status}]: ${(await res.text()).slice(0, 400)}`;
      await supabaseAdmin.from("mkt_sends").update({ status: "failed", error: err }).in("id", ids);
      await supabaseAdmin.from("mkt_campaigns").update({ status: "failed", error: err }).eq("id", c.id);
      throw new Error(err);
    }
    await supabaseAdmin.from("mkt_sends").update({ status: "sent", sent_at: new Date().toISOString() }).in("id", ids);
  }
  const { count } = await supabaseAdmin.from("mkt_sends").select("id", { count: "exact", head: true }).eq("campaign_id", c.id).eq("status", "queued");
  if (!count) await supabaseAdmin.from("mkt_campaigns").update({ status: "sent", sent_at: new Date().toISOString() }).eq("id", c.id);
  return { remaining: count ?? 0, sent: batch.length };
}

export async function runScheduled() {
  const now = new Date().toISOString();
  const { data: due } = await supabaseAdmin.from("mkt_campaigns").select("id,base_url").eq("status", "scheduled").lte("scheduled_at", now);
  for (const c of due ?? []) {
    try { await queueCampaign(c.id, c.base_url || "https://goldwingexecutivecars.com.au"); }
    catch (e) { await supabaseAdmin.from("mkt_campaigns").update({ status: "failed", error: (e as Error).message }).eq("id", c.id); }
  }
  const { data: sending } = await supabaseAdmin.from("mkt_campaigns").select("id").eq("status", "sending");
  for (const c of sending ?? []) { for (let i = 0; i < 8; i++) { try { const r = await sendBatch(c.id); if (!r.remaining) break; } catch { break; } } }
}
