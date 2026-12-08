import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { DEFAULT_STYLE } from "./email-design";
import { documentLogo } from "./document-logo";
import { payeeDetailsText, paymentMethodLine } from "./payment-instructions";
import type { Invoice, Payment, Company } from "./admin-data";

const money = (n: number) => `AUD $${Number(n).toFixed(2)}`;
function documentPdf(inv: Invoice, company: Company | null, payment?: Payment) {
  const pdf = new jsPDF({ compress: true });
  pdf.setFillColor(DEFAULT_STYLE.brand); pdf.rect(0, 0, 210, 3, "F");
  pdf.addImage(documentLogo, "PNG", 15, 12, 18, 18);
  pdf.setTextColor(DEFAULT_STYLE.brand); pdf.setFontSize(19); pdf.text("YARRA", 37, 21);
  pdf.setFontSize(9); pdf.text("EXECUTIVE CARS", 37, 28);
  pdf.setTextColor(DEFAULT_STYLE.text); pdf.setFontSize(9);
  const contact = [company?.company_name, company?.abn ? `ABN ${company.abn}` : "", company?.email, company?.phone, company?.address].filter(Boolean).join("\n");
  const contactLines: string[] = pdf.splitTextToSize(contact, 82); pdf.text(contactLines, 195, 15, { align: "right" });
  const top = Math.max(43, 20 + contactLines.length * 5);
  pdf.setFontSize(21); pdf.setTextColor(DEFAULT_STYLE.brand); pdf.text(payment ? "PAYMENT RECEIPT" : "TAX INVOICE", 15, top);
  pdf.setTextColor(DEFAULT_STYLE.text); pdf.setFontSize(10);
  const customer: string[] = pdf.splitTextToSize(`${inv.customer_name}\n${inv.customer_email ?? ""}`, 100);
  pdf.text(customer, 15, top + 10);
  pdf.text([payment?.receipt_number || inv.number, `Issued: ${payment?.paid_at || inv.issued_at}`, payment ? `Method: ${payment.method}` : `Due: ${inv.due_at ?? inv.issued_at}`],195,top+10,{align:"right"});
  autoTable(pdf, { startY: top + 30, head: [["Description", "Quantity", "Unit price", "Amount"]], body: ((inv.items as {description:string;qty:number;price:number}[]) ?? []).map(i => [i.description,i.qty,money(i.price),money(i.qty*i.price)]), headStyles: {fillColor:DEFAULT_STYLE.brand}, styles:{fontSize:10,cellPadding:4,overflow:"linebreak"}, margin:{left:15,right:15,bottom:25}, columnStyles:{1:{cellWidth:20},2:{cellWidth:33},3:{cellWidth:33}} });
  const tableEnd = (pdf as unknown as {lastAutoTable?:{finalY:number}}).lastAutoTable?.finalY ?? top+40;
  let y=tableEnd+12; if(y>215){pdf.addPage();y=25;}
  const summary = payment ? [`Payment received: ${money(Number(payment.amount))}`,`Invoice: ${inv.number}`, `Reference: ${payment.reference ?? payment.receipt_number ?? ""}`] : [`Subtotal: ${money(Number(inv.subtotal))}`,`GST (${inv.gst_percent}%): ${money(Number(inv.subtotal)*Number(inv.gst_percent)/100)}`, ...(Number(inv.admin_fee_percent)>0 ? [`Admin fee: ${money(Number(inv.subtotal)*Number(inv.admin_fee_percent)/100)}`] : []),`Total: ${money(Number(inv.total))}`,`Status: ${inv.status==="paid"?"paid":"unpaid, cash to be collected"}`];
  pdf.text(summary,15,y);y+=summary.length*6+9;
  const notes: string[] = pdf.splitTextToSize([inv.notes,company?.payment_terms,payment?"":payeeDetailsText(company)].filter(Boolean).join("\n"),180);
  for(const line of notes){if(y>265){pdf.addPage();y=25;}pdf.text(line,15,y);y+=5;}
  for(let p=1;p<=pdf.getNumberOfPages();p++){pdf.setPage(p);pdf.setFontSize(8);pdf.text(`${company?.company_name || "Yarra Executive Cars"} | ${p} / ${pdf.getNumberOfPages()}`,15,285);}
  return pdf.output("datauristring").split(",")[1] ?? "";
}

export async function invoiceEmail(invoiceId: string, method = "cash") {
  const [{data:inv,error},{data:company}] = await Promise.all([supabaseAdmin.from("invoices").select("*").eq("id",invoiceId).single(),supabaseAdmin.from("company_settings").select("*").eq("id",1).maybeSingle()]);
  if(error || !inv) throw error ?? new Error("Invoice not found.");
  if(!inv.customer_email) return {sent:0,failed:0,lastError:"No customer email saved. Invoice is available in the portal."};
  const {sendEvent} = await import("./notify.server");
  const result = await sendEvent("invoice_sent",inv.customer_email,{name:inv.customer_name,number:inv.number,total:money(Number(inv.total)),due_date:inv.due_at ?? "",method:paymentMethodLine(method,method,company)},inv.id,{attachments:[{filename:`${inv.number}.pdf`,content:documentPdf(inv,company)}]});
  if(result.sent>0 && !result.failed){const saved=await supabaseAdmin.from("invoices").update({sent_at:new Date().toISOString(),status:inv.status==="draft"?"sent":inv.status}).eq("id",inv.id);if(saved.error) throw saved.error;}
  return result;
}
export async function receiptAttachment(payment: Payment, invoice: Invoice) {
  const {data:company} = await supabaseAdmin.from("company_settings").select("*").eq("id",1).maybeSingle();
  return {filename:`${payment.receipt_number || "receipt"}.pdf`,content:documentPdf(invoice,company,payment)};
}