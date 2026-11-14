import { supabaseAdmin } from "@/integrations/supabase/client.server";

export async function getProvider() {
  const { data } = await supabaseAdmin.from("email_provider_settings").select("*").eq("id", 1).maybeSingle();
  const envKey = process.env["RESEND_API_KEY"] ?? "";
  return { ...(data ?? {}), resend_api_key: envKey, from_email: data?.from_email?.trim() || (envKey ? "onboarding@resend.dev" : ""), from_name: data?.from_name || "Yarra Executive Cars", reply_to: data?.reply_to ?? "", recovery_email: data?.recovery_email ?? "" };
}

export async function sendViaResend(opts: { to: string; subject: string; html: string; attachments?: { filename: string; content: string }[] }) {
  const p = await getProvider();
  if (!p?.resend_api_key || !p.from_email) throw new Error("Email sending is not set up yet. Add your Resend details in Email center → Email settings.");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${p.resend_api_key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: `${p.from_name || "Yarra"} <${p.from_email}>`, to: [opts.to], subject: opts.subject, html: opts.html, ...(p.reply_to ? { reply_to: p.reply_to } : {}), ...(opts.attachments?.length ? { attachments: opts.attachments } : {}) }),
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`Resend failed [${res.status}]: ${body}`);
    let msg = body;
    try { msg = JSON.parse(body).message ?? body; } catch { /* keep raw */ }
    throw new Error(`Resend error: ${msg}`);
  }
}


export async function logSend(event: string, to: string, subject: string, error?: string) {
  await supabaseAdmin.from("email_log").insert({ event, to_email: to, subject, status: error ? "failed" : "sent", error: error?.slice(0, 500) ?? null });
}

/** Checks the Resend key really works and lists verified domains. */
export async function checkResend() {
  const p = await getProvider();
  if (!p.resend_api_key) return { ok: false as const, error: "No Resend API key saved." };
  const res = await fetch("https://api.resend.com/domains", { headers: { Authorization: `Bearer ${p.resend_api_key}` } });
  const body = await res.text();
  if (!res.ok) {
    let msg = body; try { msg = JSON.parse(body).message ?? body; } catch { /* raw */ }
    // Sending-only keys can't list domains but are still valid
    if (res.status === 401 && /restricted/i.test(msg)) return { ok: true as const, domains: [] as string[], from: p.from_email };
    return { ok: false as const, error: `Resend error [${res.status}]: ${msg}` };
  }
  const domains = ((JSON.parse(body).data ?? []) as { name: string; status: string }[]).map((d) => `${d.name} (${d.status})`);
  return { ok: true as const, domains, from: p.from_email };
}
