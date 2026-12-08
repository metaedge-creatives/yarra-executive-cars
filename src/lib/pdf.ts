import { payeeDetailsText } from "./payment-instructions";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { Company, Invoice, Payment } from "@/lib/admin-data";
import { DEFAULT_STYLE, renderBlocks, type EmailDesign } from "@/lib/email-design";

type RGB = [number, number, number];
// Resolve PDF colours from the same semantic tokens as the portal, including OKLCH.
function palette() {
  const host = document.querySelector(".admin-portal") ?? document.documentElement;
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Document colours could not be loaded.");
  const read = (token: string): RGB => {
    const probe = document.createElement("span"); probe.style.color = `var(${token})`; host.appendChild(probe);
    const color = getComputedStyle(probe).color; probe.remove();
    ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = color; ctx.fillRect(0, 0, 1, 1);
    const p = ctx.getImageData(0, 0, 1, 1).data;
    return [p[0] ?? 0, p[1] ?? 0, p[2] ?? 0];
  };
  return { blue: read("--primary"), ink: read("--foreground"), muted: read("--muted-foreground"), paper: read("--card"), light: read("--secondary"), border: read("--border") };
}

let resources: Promise<{ regular: string; bold: string; logo: string }> | undefined;
async function base64(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Document font could not be loaded. Please try again.");
  const bytes = new Uint8Array(await response.arrayBuffer());
  let str = "";
  for (let i = 0; i < bytes.length; i += 0x8000) str += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(str);
}
function loadResources() {
  resources ??= Promise.all([base64("/fonts/jakarta-regular.ttf"), base64("/fonts/jakarta-semibold.ttf"), (async () => {
    const image = new Image(); image.src = "/favicon.svg"; await image.decode();
    const canvas = document.createElement("canvas"); canvas.width = canvas.height = 240;
    const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Document logo could not be loaded.");
    ctx.drawImage(image, 0, 0, 240, 240); return canvas.toDataURL("image/png");
  })()]).then(([regular, bold, logo]) => ({ regular, bold, logo })).catch(e => { resources = undefined; throw e; });
  return resources;
}
const aud = (n: number | string | null | undefined) => "$" + Number(n ?? 0).toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const clean = (value: string) => value.replace(/\u2014/g, ",");

async function newDoc(company: Company | null | undefined, title: string, number: string, customer: string, email: string | null, meta: string[]) {
  const assets = await loadResources(); const colors = palette();
  const d = new jsPDF({ unit: "mm", format: "a4", compress: true });
  d.addFileToVFS("Jakarta-Regular.ttf", assets.regular); d.addFont("Jakarta-Regular.ttf", "Jakarta", "normal");
  d.addFileToVFS("Jakarta-Bold.ttf", assets.bold); d.addFont("Jakarta-Bold.ttf", "Jakarta", "bold");
  d.setFont("Jakarta", "normal");
  d.setProperties({ title: `${title} ${number}`, author: "Yarra Executive Cars", subject: title });
  d.setFillColor(...colors.blue); d.rect(0, 0, 210, 3, "F");
  d.addImage(assets.logo, "PNG", 15, 13, 17, 17);
  d.setFont("Jakarta", "bold"); d.setFontSize(19); d.setTextColor(...colors.blue); d.text("YARRA", 36, 22);
  d.setFont("Jakarta", "normal"); d.setFontSize(8); d.text("EXECUTIVE CARS", 36, 28);
  const contact = [company?.company_name, company?.abn ? `ABN ${company.abn}` : "", company?.address, company?.phone, company?.email].filter(Boolean).join("\n");
  d.setTextColor(...colors.muted); d.setFontSize(8);
  const contacts: string[] = d.splitTextToSize(clean(contact), 82);
  d.text(contacts, 195, 16, { align: "right", lineHeightFactor: 1.4 });
  const headerBottom = Math.max(39, 16 + contacts.length * 4);
  d.setDrawColor(...colors.border); d.line(15, headerBottom, 195, headerBottom);
  const y = headerBottom + 11;
  d.setFontSize(8); d.setTextColor(...colors.muted); d.text(title === "Quote" ? "PREPARED FOR" : title === "Receipt" ? "RECEIVED FROM" : "BILLED TO", 15, y);
  d.setFont("Jakarta", "bold"); d.setFontSize(12); d.setTextColor(...colors.ink);
  const names: string[] = d.splitTextToSize(clean(customer), 85); d.text(names, 15, y + 7);
  d.setFont("Jakarta", "normal"); d.setFontSize(9);
  const emails: string[] = d.splitTextToSize(email ?? "", 85); d.text(emails, 15, y + 8 + names.length * 5);
  d.setFont("Jakarta", "bold"); d.setFontSize(21); d.setTextColor(...colors.blue); d.text(title.toUpperCase(), 195, y + 1, { align: "right" });
  d.setFontSize(11); d.text(number, 195, y + 8, { align: "right" });
  d.setFont("Jakarta", "normal"); d.setFontSize(8); d.setTextColor(...colors.muted);
  meta.forEach((line, i) => d.text(line, 195, y + 14 + i * 4.5, { align: "right" }));
  const startY = Math.max(y + 30, y + 12 + names.length * 5 + emails.length * 4);
  const continuation = () => {
    if (d.getCurrentPageInfo().pageNumber === 1) return;
    const font = d.getFont(); const size = d.getFontSize(); const color = d.getTextColor();
    d.setFont("Jakarta", "bold"); d.setFontSize(9); d.setTextColor(...colors.blue);
    d.text("YARRA EXECUTIVE CARS", 15, 14); d.text(`${title} ${number}`, 195, 14, { align: "right" });
    d.setFont(font.fontName, font.fontStyle); d.setFontSize(size); d.setTextColor(color);
  };
  const finish = () => {
    const count = d.getNumberOfPages();
    for (let i = 1; i <= count; i++) {
      d.setPage(i); d.setFont("Jakarta", "normal"); d.setFontSize(7); d.setTextColor(...colors.muted);
      d.setDrawColor(...colors.border); d.line(15, 278, 195, 278);
      const text: string[] = d.splitTextToSize(clean(company?.invoice_footer || "Yarra Executive Cars"), 145);
      d.text(text.slice(0, 2), 15, 284); d.text(`${i} / ${count}`, 195, 284, { align: "right" });
    }
  };
  return { d, colors, startY, continuation, finish };
}

type Item = { description: string; qty: number; price: number };
export async function invoicePdf(inv: Invoice, company: Company | null | undefined, paid = 0) {
  const quote = inv.kind === "quote";
  const { d, colors, startY, continuation, finish } = await newDoc(company, quote ? "Quote" : "Tax invoice", inv.number, inv.customer_name, inv.customer_email, [`Issued ${inv.issued_at}`, ...(inv.due_at ? [`${quote ? "Valid until" : "Due"} ${inv.due_at}`] : []), `Status: ${inv.status}`]);
  let y = startY;
  autoTable(d, { startY, head: [["Description", "Qty", "Unit price", "Amount"]], body: ((inv.items as Item[]) ?? []).map(i => [clean(i.description), i.qty, aud(i.price), aud(i.qty * i.price)]),
    styles: { font: "Jakarta", fontSize: 9, cellPadding: 4, textColor: colors.ink, lineColor: colors.border, overflow: "linebreak" },
    headStyles: { fillColor: colors.blue, textColor: colors.paper, fontStyle: "bold" }, alternateRowStyles: { fillColor: colors.light },
    columnStyles: { 1: { halign: "right", cellWidth: 16 }, 2: { halign: "right", cellWidth: 31 }, 3: { halign: "right", cellWidth: 33 } },
    margin: { left: 15, right: 15, top: 23, bottom: 25 }, rowPageBreak: "avoid", willDrawPage: continuation,
    didDrawPage: (data) => { y = data.cursor?.y ?? startY; },
  });
  const rows: [string, string][] = [["Subtotal", aud(Number(inv.subtotal) + Number(inv.discount))]];
  if (Number(inv.discount) > 0) rows.push(["Discount", "-" + aud(inv.discount)]);
  rows.push([`GST (${Number(inv.gst_percent)}%)`, aud(Number(inv.subtotal) * Number(inv.gst_percent) / 100)]);
  if (Number(inv.admin_fee_percent) > 0) rows.push([`Admin fee (${Number(inv.admin_fee_percent)}%)`, aud(Number(inv.subtotal) * Number(inv.admin_fee_percent) / 100)]);
  rows.push(["Total AUD", aud(inv.total)]);
  if (!quote) rows.push(["Paid", aud(paid)], ["Balance due", aud(Math.max(0, Number(inv.total) - paid))]);
  const ensure = (height: number) => { if (y + height > 270) { d.addPage(); continuation(); y = 26; } };
  y += 8; ensure(rows.length * 7 + 8);
  rows.forEach(([label, value]) => {
    const strong = label === "Total AUD" || label === "Balance due";
    d.setFont("Jakarta", strong ? "bold" : "normal"); d.setFontSize(strong ? 11 : 9); d.setTextColor(...(strong ? colors.blue : colors.ink));
    if (strong) { d.setFillColor(...colors.light); d.rect(108, y - 5, 87, 8, "F"); }
    d.text(label, 112, y); d.text(value, 191, y, { align: "right" }); y += 8;
  });
  y += 5;
  const blocks = [["Notes", inv.notes], ...(!quote ? [["Payment terms", company?.payment_terms], ["How to pay", payeeDetailsText(company)]] : [])];
  for (const [label, text] of blocks) {
    if (!text) continue;
    d.setFont("Jakarta", "normal"); d.setFontSize(9);
    const lines: string[] = d.splitTextToSize(clean(text), 180);
    ensure(18); d.setFont("Jakarta", "bold"); d.setTextColor(...colors.blue); d.text(label ?? "", 15, y); y += 6;
    d.setFont("Jakarta", "normal"); d.setTextColor(...colors.muted);
    for (const line of lines) { ensure(5); d.text(line, 15, y); y += 5; }
    y += 6;
  }
  finish(); return d;
}

export async function receiptPdf(p: Payment, inv: Invoice | undefined, company: Company | null | undefined) {
  const { d, colors, startY, continuation, finish } = await newDoc(company, "Receipt", p.receipt_number ?? "", inv?.customer_name ?? p.reference ?? "Customer", inv?.customer_email ?? null, [`Paid ${p.paid_at}`]);
  autoTable(d, { startY, body: [["Invoice", inv?.number ?? "Not linked"], ["Amount paid", `${aud(p.amount)} AUD`], ["Payment method", p.method], ["Reference", p.reference || "Not supplied"], ...(p.notes ? [["Notes", clean(p.notes)]] : [])], theme: "striped", styles: { font: "Jakarta", fontSize: 10, cellPadding: 5, textColor: colors.ink }, alternateRowStyles: { fillColor: colors.light }, columnStyles: { 0: { fontStyle: "bold", cellWidth: 50 } }, margin: { left: 15, right: 15, top: 23, bottom: 25 }, rowPageBreak: "avoid", willDrawPage: continuation });
  finish(); return d;
}

// One private in-memory document only. Regenerate whenever its invoice, settings or payments change.
let prepared: { key: string; promise: Promise<Blob> } | undefined;
export function prepareInvoicePdf(inv: Invoice, company: Company | null | undefined, paid = 0) {
  const key = JSON.stringify([inv, company, paid]);
  if (prepared?.key === key) return prepared.promise;
  const promise = invoicePdf(inv, company, paid).then(d => d.output("blob"));
  prepared = { key, promise };
  void promise.catch(() => { if (prepared?.key === key) prepared = undefined; });
  return promise;
}
export const pdfBase64 = (d: jsPDF) => d.output("datauristring").split(",")[1] ?? "";
const escape = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] ?? c));
export function docEmailHtml(o: { name: string; heading: string; body: string; amount?: string; company?: string | null | undefined; quote?: boolean; pay?: string }) {
  const design: EmailDesign = {
    v: 2,
    preheader: `${o.heading} from ${o.company ?? "Yarra Executive Cars"}`,
    style: DEFAULT_STYLE,
    blocks: [
      { id: "header", type: "header", title: "YARRA", subtitle: "Executive Cars" },
      { id: "heading", type: "heading", text: o.heading, align: "left" },
      { id: "message", type: "text", html: `<p>Hi ${escape(o.name)},</p><p>${escape(o.body)}</p>` },
      ...(o.amount ? [{ id: "amount", type: "details" as const, rows: [{ label: o.quote ? "Quotation total" : "Amount", value: o.amount }] }] : []),
      ...(o.pay && !o.quote ? [{ id: "pay", type: "details" as const, rows: o.pay.split("\n").filter(Boolean).map(line => { const i = line.indexOf(": "); return i > 0 ? { label: line.slice(0, i), value: line.slice(i + 2) } : { label: "Payment", value: line }; }) }] : []),
      ...(o.quote ? [{ id: "note", type: "note" as const, text: "Your quotation is attached as a PDF. Contact our team to confirm availability and accept this quote." }] : []),
      { id: "footer", type: "footer", text: `${o.company ?? "Yarra Executive Cars"}\nbookings@yarraexecutivecars.com` },
    ],
  };
  return renderBlocks(design);
}