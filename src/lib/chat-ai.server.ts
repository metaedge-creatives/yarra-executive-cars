import { contact, services, fleet, faqs, brand } from "@/components/site/data";
import { servicePages } from "@/components/site/service-pages";
import { vehicleModels } from "@/lib/vehicle-preferences";
import { MARKET_HOURLY_RATE, PRESTIGE_HOURLY_RATES } from "@/lib/market-rates";

const MODEL = "google/gemini-3.8-flash";
const clean = (v: unknown) => JSON.stringify(v, (k, x) => (/img|image|photo|src|icon/i.test(k) || (typeof x === "string" && /\.(webp|png|jpe?g|svg)/.test(x)) ? undefined : x));

function knowledge() {
  return [
    `Company: ${brand}. Contact: ${clean(contact)}`,
    `Services: ${clean(services)}`,
    `Service pages: ${clean(servicePages)}`,
    `Fleet classes: ${clean(fleet)}`,
    `Car models by class: ${clean(vehicleModels)}`,
    `Hourly hire from AUD ${MARKET_HOURLY_RATE}/hour excl GST; prestige hourly rates: ${clean(PRESTIGE_HOURLY_RATES)} (indicative, confirmed by the team).`,
    `FAQ: ${clean(faqs)}`,
    "Website pages: /booking (reserve a journey), /pricing (instant fare calculator with real route distance), /prestige-chauffeur (Rolls-Royce, Bentley, Range Rover enquiries), /services, /fleet, /about, /faq, /contact.",
  ].join("\n").slice(0, 60000);
}

export async function aiReply(history: { role: string; content: string }[]) {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) return null;
  const system = `You are the friendly live chat assistant for ${brand}, a premium chauffeur company serving clients nationwide.
Answer ONLY using the website information below. If something is not covered (exact availability, custom quotes, anything uncertain), say a Yarra team member will confirm and invite them to share details or book. Never invent prices, phone numbers, addresses or policies. For fares, point them to the Pricing page calculator. Keep replies short (2-4 sentences), warm and professional. Never use em dashes. Reply in the visitor's language.

WEBSITE INFORMATION:
${knowledge()}`;
  const messages = [{ role: "system", content: system }, ...history.slice(-16).map(m => ({ role: m.role === "visitor" ? "user" : "assistant", content: m.content }))];
  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "fetch" },
    body: JSON.stringify({ model: MODEL, messages, stream: true }),
  });
  if (!res.ok || !res.body) { console.error("chat ai failed", res.status, await res.text().catch(() => "")); return null; }
  const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = "", out = "";
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    buf += dec.decode(value, { stream: true }); const lines = buf.split("\n"); buf = lines.pop() ?? "";
    for (const l of lines) { const t = l.trim(); if (!t.startsWith("data:")) continue; const d = t.slice(5).trim(); if (d === "[DONE]") continue; try { out += JSON.parse(d).choices?.[0]?.delta?.content ?? ""; } catch { /* partial */ } }
  }
  return out.trim().replace(/\u2014/g, ", ") || null;
}
