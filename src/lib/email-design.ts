import { BOOKING_FIELD_TAGS } from "./booking-tags";
import emailLogo from "@/assets/yarra-email-logo.png.asset.json";
export type EmailStyle = {
  pageBg: string; contentBg: string; brand: string; brandDark: string;
  heading: string; text: string; font: string; headingFont: string; radius: number;
};

export type Block =
  | { id: string; type: "header"; title: string; subtitle: string }
  | { id: string; type: "heading"; text: string; align: "left" | "center" }
  | { id: string; type: "text"; html: string }
  | { id: string; type: "button"; label: string; url: string; align: "left" | "center" }
  | { id: string; type: "image"; src: string; alt: string }
  | { id: string; type: "details"; rows: { label: string; value: string }[] }
  | { id: string; type: "list"; items: string[] }
  | { id: string; type: "note"; text: string }
  | { id: string; type: "divider" }
  | { id: string; type: "spacer"; size: number }
  | { id: string; type: "footer"; text: string }
  | { id: string; type: "columns"; cols: Col[] }
  | { id: string; type: "imageText"; src: string; title: string; html: string; label: string; url: string; side: "left" | "right" }
  | { id: string; type: "social"; links: { name: string; url: string }[] }
  | { id: string; type: "video"; thumb: string; url: string; caption: string }
  | { id: string; type: "coupon"; title: string; code: string; text: string }
  | { id: string; type: "testimonial"; quote: string; author: string; role: string }
  | { id: string; type: "card"; src: string; title: string; text: string; price: string; label: string; url: string }
  | { id: string; type: "buttons"; a: { label: string; url: string }; b: { label: string; url: string } }
  | { id: string; type: "html"; html: string };

export type Col = { src: string; title: string; text: string; label: string; url: string };

export type BlockType = Block["type"];

export type EmailDesign = { v: 2; preheader: string; style: EmailStyle; blocks: Block[] };

const SANS = "'Plus Jakarta Sans', Helvetica, Arial, sans-serif";
const DISPLAY = "'Plus Jakarta Sans', Helvetica, Arial, sans-serif";
export const LOGO_URL = `https://yarraexecutivecars.com${emailLogo.url}`;
export const DEFAULT_STYLE: EmailStyle = {
  pageBg: "#EEF4F7", contentBg: "#FFFFFF", brand: "#306F91", brandDark: "#1E4A63",
  heading: "#1A1A1A", text: "#4A4A4A", font: SANS, headingFont: DISPLAY, radius: 18,
};

export const FONTS = [
  { label: "Plus Jakarta Sans (website)", value: "'Plus Jakarta Sans', Helvetica, Arial, sans-serif" },
  { label: "Outfit (website headings)", value: "'Plus Jakarta Sans', Helvetica, Arial, sans-serif" },
  { label: "Elegant serif", value: "Georgia, 'Times New Roman', serif" },
  { label: "Clean sans", value: "Helvetica, Arial, sans-serif" },
  { label: "Modern", value: "'Trebuchet MS', Verdana, sans-serif" },
];

export const uid = () => Math.random().toString(36).slice(2, 10);

export const BLOCK_LABELS: Record<BlockType, string> = {
  header: "Brand header", heading: "Heading", text: "Text", button: "Button", image: "Image",
  details: "Detail card", list: "Item list", note: "Highlight / note", divider: "Divider", spacer: "Spacer", footer: "Footer",
  columns: "Columns", imageText: "Image + text", social: "Social icons", video: "Video", coupon: "Offer / coupon",
  testimonial: "Testimonial", card: "Vehicle / product card", buttons: "Two buttons", html: "Custom HTML",
};

const SITE = "https://yarraexecutivecars.com";
export const newCol = (title = "Column title"): Col => ({ src: "", title, text: "A short description goes here.", label: "Learn more", url: `${SITE}/booking` });

export function newBlock(type: BlockType): Block {
  const id = uid();
  switch (type) {
    case "header": return { id, type, title: "YARRA", subtitle: "Executive Cars" };
    case "heading": return { id, type, text: "Your heading", align: "left" };
    case "text": return { id, type, html: "<p>Write your message here.</p>" };
    case "button": return { id, type, label: "Book your chauffeur", url: `${SITE}/booking`, align: "center" };
    case "image": return { id, type, src: "", alt: "" };
    case "details": return { id, type, rows: [{ label: "Pickup", value: "{{pickup}}" }, { label: "Drop-off", value: "{{dropoff}}" }] };
    case "list": return { id, type, items: ["First point", "Second point"] };
    case "note": return { id, type, text: "Please note: write the important message here." };
    case "divider": return { id, type };
    case "spacer": return { id, type, size: 24 };
    case "footer": return { id, type, text: "Yarra Executive Cars · Executive chauffeur service\n+00 000 000 000\nbookings@yarraexecutivecars.com" };
    case "columns": return { id, type, cols: [newCol("Airport transfers"), newCol("Corporate travel")] };
    case "imageText": return { id, type, src: "", title: "A better way to travel", html: "<p>Describe your service or news here.</p>", label: "Find out more", url: `${SITE}/services`, side: "left" };
    case "social": return { id, type, links: [{ name: "Facebook", url: "https://facebook.com" }, { name: "Instagram", url: "https://instagram.com" }, { name: "LinkedIn", url: "https://linkedin.com" }] };
    case "video": return { id, type, thumb: "", url: "https://youtube.com", caption: "Watch the video" };
    case "coupon": return { id, type, title: "15% off your next ride", code: "GOLD15", text: "Use this code when you book. Valid until the end of the month." };
    case "testimonial": return { id, type, quote: "Impeccable service from start to finish. Our chauffeur was early, courteous and the car was spotless.", author: "Sarah M.", role: "Corporate client" };
    case "card": return { id, type, src: "", title: "Mercedes-Benz S-Class", text: "Our flagship executive sedan for up to 3 passengers.", price: "From $149", label: "Book this car", url: `${SITE}/booking` };
    case "buttons": return { id, type, a: { label: "Book now", url: `${SITE}/booking` }, b: { label: "Call us", url: "tel:1300465394" } };
    case "html": return { id, type, html: "<p style=\"text-align:center\">Your custom HTML</p>" };
  }
}

export function parseDesign(body: string): EmailDesign {
  try {
    const d = JSON.parse(body);
    if (d && d.v === 2 && Array.isArray(d.blocks)) return { ...d, style: { ...DEFAULT_STYLE, ...d.style } };
  } catch { /* legacy html */ }
  return { v: 2, preheader: "", style: DEFAULT_STYLE, blocks: [newBlock("header"), { id: uid(), type: "text", html: body || "<p></p>" }, newBlock("footer")] };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const fill = (s: string, data: Record<string, string>) => s.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => data[k] ?? m);

export function renderBlocks(d: EmailDesign, data: Record<string, string> = {}, opts: { after?: string; link?: (url: string) => string } = {}) {
  const s = d.style;
  const f = (t: string) => fill(t, data);
  const L = (u: string) => esc(opts.link ? opts.link(f(u)) : f(u));
  const cell = (inner: string, pad = "8px 40px") => `<tr><td style="padding:${pad}">${inner}</td></tr>`;
  const btn = (label: string, url: string, ghost = false) => `<a href="${L(url)}" style="display:inline-block;${ghost ? `border:2px solid ${s.brand};color:${s.heading};` : `background:${s.brand};background-image:linear-gradient(135deg,#9CC3D8,${s.brand});color:${s.brandDark};`}text-decoration:none;font-family:${s.headingFont};font-weight:600;padding:13px 28px;border-radius:999px;font-size:12px;letter-spacing:2px;text-transform:uppercase">${esc(f(label))}</a>`;
  const img = (src: string, r = s.radius - 4) => src ? `<img src="${esc(f(src))}" alt="" style="display:block;width:100%;height:auto;border-radius:${Math.max(0, r)}px" />` : `<div style="background:#E3EDF2;height:140px;border-radius:${Math.max(0, r)}px"></div>`;
  const out = d.blocks.map((b) => {
    switch (b.type) {
      case "header": return `<tr><td style="background-color:${s.contentBg};padding:30px 40px;border-radius:${s.radius}px ${s.radius}px 0 0;border-bottom:3px solid ${s.brand}"><table cellpadding="0" cellspacing="0"><tr><td style="vertical-align:middle;padding-right:18px"><img src="${LOGO_URL}" width="64" height="64" alt="Yarra Executive Cars logo" style="display:block;width:64px;height:64px;border:0" /></td><td style="vertical-align:middle"><div style="font-family:${s.headingFont};font-size:24px;letter-spacing:0;color:${s.brand};font-weight:600;line-height:1.2">${esc(f(b.title))}</div><div style="font-family:${s.headingFont};font-size:14px;letter-spacing:0;color:${s.text};margin-top:7px">${esc(f(b.subtitle))}</div></td></tr></table></td></tr>`;
      case "heading": return cell(`<h1 style="margin:22px 0 0;font-family:${s.headingFont};font-weight:600;font-size:28px;line-height:1.25;letter-spacing:-0.3px;color:${s.heading};text-align:${b.align}">${esc(f(b.text))}</h1><div style="height:3px;width:48px;background:${s.brand};border-radius:3px;margin:14px ${b.align === "center" ? "auto" : "0"} 6px"></div>`);
      case "text": return cell(`<div style="font-size:15px;line-height:1.7;color:${s.text}">${f(b.html)}</div>`);
      case "button": return cell(`<div style="text-align:${b.align};padding:10px 0">${btn(b.label, b.url)}</div>`);
      case "image": return b.src ? cell(`<img src="${esc(f(b.src))}" alt="${esc(b.alt)}" style="display:block;width:100%;height:auto;border-radius:${Math.max(0, s.radius - 4)}px" />`) : "";
      case "details": return cell(`<table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #D6E4EC;border-radius:${s.radius}px;border-collapse:separate;overflow:hidden;background:#F3F8FA">${b.rows.map((r, i) => `<tr><td style="padding:12px 18px;font-size:13px;color:#5E7A8A;text-transform:uppercase;letter-spacing:1px;width:38%;${i ? "border-top:1px solid #D6E4EC;" : ""}">${esc(f(r.label))}</td><td style="padding:12px 18px;font-size:15px;color:${s.heading};font-weight:bold;${i ? "border-top:1px solid #D6E4EC;" : ""}">${esc(f(r.value))}</td></tr>`).join("")}</table>`);
      case "list": return cell(`<table cellpadding="0" cellspacing="0">${b.items.map((it) => `<tr><td style="padding:4px 10px 4px 0;color:${s.brand};font-size:16px;vertical-align:top">✦</td><td style="padding:4px 0;font-size:15px;color:${s.text};line-height:1.6">${esc(f(it))}</td></tr>`).join("")}</table>`);
      case "note": return cell(`<div style="border-left:4px solid ${s.brand};background:#EAF2F6;padding:14px 18px;border-radius:8px;font-size:14px;color:${s.heading};line-height:1.6">${esc(f(b.text))}</div>`);
      case "divider": return cell(`<hr style="border:none;border-top:1px solid #D6E4EC;margin:12px 0" />`);
      case "spacer": return `<tr><td style="height:${b.size}px;line-height:${b.size}px">&nbsp;</td></tr>`;
      case "footer": return `<tr><td style="padding:26px 40px;background:#F3F8FA;font-size:12px;line-height:1.8;color:#5E7A8A;text-align:center;border-top:3px solid ${s.brand};border-radius:0 0 ${s.radius}px ${s.radius}px">${esc(f(b.text)).replace(/\n/g, "<br/>")}</td></tr>`;
      case "columns": {
        const w = Math.floor(100 / b.cols.length);
        return cell(`<table width="100%" cellpadding="0" cellspacing="0"><tr>${b.cols.map((c) => `<td width="${w}%" style="vertical-align:top;padding:6px">${img(c.src)}<div style="font-family:${s.headingFont};font-weight:600;font-size:17px;color:${s.heading};margin:12px 0 6px">${esc(f(c.title))}</div><div style="font-size:14px;line-height:1.6;color:${s.text}">${esc(f(c.text))}</div>${c.label ? `<div style="margin-top:10px"><a href="${L(c.url)}" style="color:${s.brand};font-weight:bold;font-size:13px;text-decoration:none">${esc(f(c.label))} →</a></div>` : ""}</td>`).join("")}</tr></table>`, "8px 34px");
      }
      case "imageText": {
        const im = `<td width="45%" style="vertical-align:middle;padding:6px">${img(b.src)}</td>`;
        const tx = `<td style="vertical-align:middle;padding:6px 6px 6px 18px"><div style="font-family:${s.headingFont};font-weight:600;font-size:20px;color:${s.heading};margin-bottom:8px">${esc(f(b.title))}</div><div style="font-size:14px;line-height:1.6;color:${s.text}">${f(b.html)}</div>${b.label ? `<div style="margin-top:12px">${btn(b.label, b.url)}</div>` : ""}</td>`;
        return cell(`<table width="100%" cellpadding="0" cellspacing="0"><tr>${b.side === "left" ? im + tx : tx + im}</tr></table>`, "8px 34px");
      }
      case "social": return cell(`<div style="text-align:center;padding:6px 0">${b.links.map((l) => `<a href="${L(l.url)}" style="display:inline-block;margin:4px;padding:8px 16px;border-radius:999px;background:${s.brandDark};color:${s.brand};font-size:12px;font-weight:bold;text-decoration:none;letter-spacing:1px">${esc(l.name)}</a>`).join("")}</div>`);
      case "video": return cell(`<a href="${L(b.url)}" style="display:block;text-decoration:none;position:relative">${b.thumb ? `<img src="${esc(b.thumb)}" alt="" style="display:block;width:100%;border-radius:${s.radius - 4}px" />` : `<div style="background:${s.brandDark};height:240px;border-radius:${s.radius - 4}px"></div>`}<div style="text-align:center;margin-top:-150px;height:150px"><span style="display:inline-block;width:64px;height:64px;line-height:64px;border-radius:50%;background:${s.brand};color:${s.brandDark};font-size:26px">▶</span></div></a><p style="text-align:center;font-size:13px;color:${s.text};margin:8px 0 0">${esc(f(b.caption))}</p>`);
      case "coupon": return cell(`<div style="border:2px dashed ${s.brand};border-radius:${s.radius}px;padding:24px;text-align:center;background:#F7FAFB"><div style="font-family:${s.headingFont};font-size:22px;font-weight:600;color:${s.heading}">${esc(f(b.title))}</div><div style="display:inline-block;margin:14px 0;padding:10px 26px;background:${s.brandDark};color:${s.brand};font-family:monospace;font-size:22px;letter-spacing:4px;border-radius:8px">${esc(f(b.code))}</div><div style="font-size:13px;color:${s.text}">${esc(f(b.text))}</div></div>`);
      case "testimonial": return cell(`<div style="background:#F3F8FA;border-radius:${s.radius}px;padding:26px 28px;text-align:center"><div style="font-size:38px;color:${s.brand};line-height:1">“</div><div style="font-family:Georgia,serif;font-style:italic;font-size:17px;line-height:1.6;color:${s.heading}">${esc(f(b.quote))}</div><div style="margin-top:12px;font-size:13px;color:${s.brand};font-weight:bold">${esc(f(b.author))}</div><div style="font-size:12px;color:#5E7A8A">${esc(f(b.role))}</div></div>`);
      case "card": return cell(`<table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #D6E4EC;border-radius:${s.radius}px;border-collapse:separate;overflow:hidden"><tr><td>${img(b.src, 0)}</td></tr><tr><td style="padding:18px 22px"><div style="font-family:${s.headingFont};font-weight:600;font-size:19px;color:${s.heading}">${esc(f(b.title))}</div><div style="font-size:14px;color:${s.text};margin:6px 0 12px;line-height:1.6">${esc(f(b.text))}</div><table width="100%"><tr><td style="font-size:18px;font-weight:bold;color:${s.brand}">${esc(f(b.price))}</td><td align="right">${btn(b.label, b.url)}</td></tr></table></td></tr></table>`);
      case "buttons": return cell(`<div style="text-align:center;padding:8px 0">${btn(b.a.label, b.a.url)}&nbsp;&nbsp;${btn(b.b.label, b.b.url, true)}</div>`);
      case "html": return cell(f(b.html));
    }
  }).join("");
  return `<!doctype html><html><head><meta charset="utf-8"/><link href="https://fonts.googleapis.com/css2?family=Plus Jakarta Sans:wght@400;600;700&family=Outfit:wght@500;600&display=swap" rel="stylesheet"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head><body style="margin:0;background:${s.pageBg};font-family:${s.font}"><div style="display:none;max-height:0;overflow:hidden">${esc(f(d.preheader))}</div><table width="100%" cellpadding="0" cellspacing="0" style="background:${s.pageBg};padding:32px 12px"><tr><td align="center"><table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${s.contentBg};border-radius:${s.radius}px;box-shadow:0 10px 30px rgba(60,45,10,.08)">${out}<tr><td style="height:16px"></td></tr></table>${opts.after ?? ""}</td></tr></table></body></html>`;
}

export const SAMPLE_DATA: Record<string, string> = {
  ...Object.fromEntries(Object.keys(BOOKING_FIELD_TAGS).map((key) => [key, "Example value"])),
  details: "Passenger name: Sarah Mitchell\nReturn date: 4 Oct 2026",
  booking_number: "YEC-100024", payment_details: "PayID",
  name: "Sarah Mitchell", email: "sarah@example.com", phone: "+61 412 000 111",
  pickup: "City Airport, Terminal 1", dropoff: "Grand Hotel, City Centre", date: "Fri 3 Oct, 7:30 am",
  fare: "$149.50", chauffeur: "James R.", vehicle: "Mercedes-Benz E-Class", number: "YE-1024",
  total: "$164.45", amount: "$164.45", due_date: "17 Oct 2026", valid_until: "10 Oct 2026",
  message: "Hi, I need a car from the airport next Friday.", subject: "Airport transfer", source: "Contact page", method: "Card (Stripe)", receipt: "RC-1042", pay_url: "https://checkout.stripe.com/pay/example", provider: "Stripe", passengers: "2", status: "Confirmed",
};

/** Events that can send an email, shown on the Notifications tab. */
export const NOTIFICATION_EVENTS = [
  { key: "trip_update", group: "Bookings", title: "Chauffeur journey update", to: "To the customer", desc: "The customer receives chauffeur progress and their private journey link.", template: "Journey update" },
  { key: "trip_link", group: "Bookings", title: "Private customer journey link", to: "To the customer", desc: "Staff can email the customer their private journey page from the Trip panel.", template: "Journey update" },
  { key: "chat_started", group: "Live chat", title: "New chat started", to: "To admin", desc: "You are emailed whenever a visitor starts a live chat.", template: "New live chat alert (admin)" },
  { key: "agent_requested", group: "Live chat", title: "Visitor asks for a person", to: "To admin", desc: "You are emailed when a visitor asks to talk to a team member.", template: "New live chat alert (admin)" },
  { key: "booking_received", group: "Bookings", title: "Booking received", to: "To the customer", desc: "The customer is emailed when they submit a booking.", template: "Booking received" },
  { key: "booking_admin", group: "Bookings", title: "New booking alert", to: "To admin", desc: "You are emailed with the full details when a new booking comes in.", template: "New booking alert (admin)" },
  { key: "booking_confirmed", group: "Bookings", title: "Booking confirmed", to: "To the customer", desc: "The customer is emailed when you change a booking to Confirmed.", template: "Booking confirmed" },
  { key: "booking_completed", group: "Bookings", title: "Trip completed", to: "To the customer", desc: "A thank-you is sent when you mark a booking as Completed.", template: "Trip completed" },
  { key: "booking_cancelled", group: "Bookings", title: "Booking cancelled", to: "To the customer", desc: "The customer is emailed when you change a booking to Cancelled.", template: "Booking cancelled" },
  { key: "enquiry_reply", group: "Forms", title: "Form received (thank-you)", to: "To the customer", desc: "The sender gets a thank-you when they use the contact or footer form.", template: "Enquiry reply" },
  { key: "form_admin", group: "Forms", title: "New form submission alert", to: "To admin", desc: "You are emailed with the message whenever a website form is submitted.", template: "New form submission (admin)" },
  { key: "quote_sent", group: "Finance", title: "Quote sent", to: "To the customer", desc: "The customer is emailed when you send a quote.", template: "Quote" },
  { key: "invoice_sent", group: "Finance", title: "Invoice sent", to: "To the customer", desc: "The customer is emailed when you send an invoice.", template: "Invoice" },
  { key: "payment_link", group: "Payments", title: "Payment link", to: "To the customer", desc: "The customer is emailed a secure card payment link when you send one from a booking. Staff on the main list get a copy.", template: "Payment link" },
  { key: "payment_receipt", group: "Payments", title: "Payment receipt", to: "To the customer", desc: "The customer gets a receipt when a payment is recorded or paid online.", template: "Payment receipt" },
  { key: "payment_admin", group: "Payments", title: "Payment received alert", to: "To admin", desc: "You are emailed whenever a payment is recorded or paid online.", template: "Payment received (admin)" },
] as const;

export type NotifSettings = Record<string, { on: boolean; templateId?: string | undefined; recipients?: string[] | undefined }>;

/** Default staff address lists (editable in Email center). Main list gets every notification; booking list gets booking alerts only. */
export const RECIPIENT_DEFAULTS: Record<"notify_form_emails" | "notify_booking_emails", string> = {
  notify_form_emails: "bookings@yarraexecutivecars.com",
  notify_booking_emails: "bookings@yarraexecutivecars.com",
};
export const splitEmails = (v: string) => [...new Set(v.split(/[,;\s]+/).map((x) => x.trim().toLowerCase()).filter((x) => x.includes("@")))];

/** Who a notification goes to. Admin events: custom list if set, else main list (+ booking list for booking alerts).
 *  Customer events: the customer, plus any custom copy addresses. */
export function resolveRecipients(key: string, lists: { main: string[]; booking: string[] }, custom?: string[]) {
  const ev = NOTIFICATION_EVENTS.find((e) => e.key === key);
  const admin = ev?.to === "To admin";
  if (!admin) return { admin, list: custom ?? [], isCustom: !!custom };
  if (custom) return { admin, list: custom, isCustom: true };
  return { admin, list: key === "booking_admin" ? [...new Set([...lists.main, ...lists.booking])] : lists.main, isCustom: false };
}
