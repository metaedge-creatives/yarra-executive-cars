// PayID payments: receipts are checked by staff. Nothing here ever treats an upload as proof of payment.
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { RECEIPT_BUCKET, RECEIPT_MAX_BYTES, RECEIPT_TYPES, canUploadReceipt, receiptProblem, sniffReceipt, type PayidAction } from "./payid";

const SITE = "https://yarraexecutivecars.com";
export const payidPageUrl = (token: string) => `${SITE}/payment/${token}`;

export async function payidEnabled() {
  const { data } = await supabaseAdmin.from("company_settings").select("payid_enabled").eq("id", 1).maybeSingle();
  return data?.payid_enabled !== false;
}

async function byToken(token: string) {
  const { data } = await supabaseAdmin.from("payid_payments").select("*").eq("access_token", token).maybeSingle();
  return data;
}

/** What the holder of a payment link may see: no names, addresses or contact details. */
export async function publicPayment(token: string) {
  const p = await byToken(token);
  if (!p) return null;
  const [{ data: b }, { data: inv }, { data: c }] = await Promise.all([
    supabaseAdmin.from("bookings").select("booking_number,fare").eq("id", p.booking_id).maybeSingle(),
    supabaseAdmin.from("invoices").select("total").eq("booking_id", p.booking_id).eq("kind", "invoice").neq("status", "void").order("created_at").limit(1).maybeSingle(),
    supabaseAdmin.from("company_settings").select("payid,payid_name,bank_account_name,payid_enabled").eq("id", 1).maybeSingle(),
  ]);
  const amount = Number(p.amount ?? inv?.total ?? b?.fare ?? 0);
  const enabled = c?.payid_enabled !== false;
  return {
    reference: b?.booking_number ?? "",
    status: p.status,
    amount: amount > 0 ? amount : null,
    payid: enabled ? (c?.payid ?? "").trim() : "",
    payidName: enabled && (c?.payid ?? "").trim() ? ((c?.payid_name ?? "").trim() || (c?.bank_account_name ?? "").trim()) : "",
    receiptName: p.receipt_name,
    canUpload: canUploadReceipt(p.status),
  };
}

export async function startReceipt(token: string, mime: string, size: number) {
  const p = await byToken(token);
  if (!p) throw new Error("This payment link is not valid.");
  if (!canUploadReceipt(p.status)) throw new Error("A receipt can no longer be uploaded for this payment.");
  const problem = receiptProblem(mime, size);
  if (problem) throw new Error(problem);
  const path = `${p.id}/${crypto.randomUUID()}.${RECEIPT_TYPES[mime]}`;
  const { data, error } = await supabaseAdmin.storage.from(RECEIPT_BUCKET).createSignedUploadUrl(path);
  if (error || !data) throw new Error("The upload could not be started. Please try again.");
  return { path, uploadToken: data.token };
}

export async function finishReceipt(token: string, path: string, fileName: string, note: string) {
  const p = await byToken(token);
  if (!p) throw new Error("This payment link is not valid.");
  if (!path.startsWith(`${p.id}/`) || !/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp|pdf)$/.test(path)) throw new Error("This upload does not belong to your payment.");
  const store = supabaseAdmin.storage.from(RECEIPT_BUCKET);
  const { data: file, error } = await store.download(path);
  if (error || !file) throw new Error("The receipt did not upload. Please try again.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = sniffReceipt(bytes);
  if (!mime || bytes.length === 0 || bytes.length > RECEIPT_MAX_BYTES || !path.endsWith(`.${RECEIPT_TYPES[mime]}`)) {
    await store.remove([path]);
    throw new Error("That file is not a valid image or PDF. Upload a JPG, PNG, WebP or PDF up to 5 MB.");
  }
  const saved = await supabaseAdmin.rpc("payid_receipt_submitted", { tok: token, path, file_name: fileName, mime, file_size: bytes.length, note });
  if (saved.error) { await store.remove([path]); throw new Error(saved.error.message); }
  if (typeof saved.data === "string" && saved.data && saved.data !== path) await store.remove([saved.data]);
  return publicPayment(token);
}

export async function receiptUrl(id: string) {
  const { data: p } = await supabaseAdmin.from("payid_payments").select("receipt_path,receipt_mime,receipt_name").eq("id", id).maybeSingle();
  if (!p?.receipt_path) return null;
  const { data } = await supabaseAdmin.storage.from(RECEIPT_BUCKET).createSignedUrl(p.receipt_path, 300);
  return data ? { url: data.signedUrl, mime: p.receipt_mime ?? "", name: p.receipt_name ?? "Receipt" } : null;
}

async function actorLabel(userId: string) {
  const { data: profile } = await supabaseAdmin.from("profiles").select("full_name").eq("id", userId).maybeSingle();
  if (profile?.full_name?.trim()) return profile.full_name.trim();
  const { data: member } = await supabaseAdmin.from("team_members").select("name").eq("user_id", userId).maybeSingle();
  if (member?.name?.trim()) return member.name.trim();
  const { data } = await supabaseAdmin.auth.admin.getUserById(userId);
  return data.user?.email ?? "Team member";
}

async function rejectionEmail(paymentId: string) {
  const { data: p } = await supabaseAdmin.from("payid_payments").select("access_token,booking_id").eq("id", paymentId).maybeSingle();
  const { data: b } = p ? await supabaseAdmin.from("bookings").select("name,email,booking_number").eq("id", p.booking_id).maybeSingle() : { data: null };
  if (!p || !b?.email) return "No customer email saved.";
  const { DEFAULT_STYLE, newBlock, renderBlocks } = await import("./email-design");
  const { sendViaResend } = await import("./email-provider.server");
  const { logEmail } = await import("./notify.server");
  const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch] ?? ch);
  const subject = `We could not match your PayID payment for booking ${b.booking_number}`;
  const html = renderBlocks({ v: 2, preheader: subject, style: DEFAULT_STYLE, blocks: [
    newBlock("header"),
    { id: "h", type: "heading", text: "We could not match your payment", align: "left" },
    { id: "t", type: "text", html: `<p>Hi ${esc(b.name)},</p><p>We checked the receipt you sent for booking ${esc(b.booking_number)} and could not match it to a payment in our account. Please check the PayID, amount and reference, then upload your receipt again, or reply to this email and we will help.</p>` },
    { id: "b", type: "button", label: "Upload receipt again", url: payidPageUrl(p.access_token), align: "center" },
    newBlock("footer"),
  ] }, {});
  try { await sendViaResend({ to: b.email, subject, html }); await logEmail("payid_rejected", b.email, subject, undefined, paymentId); return null; }
  catch (e) { const m = (e as Error).message; await logEmail("payid_rejected", b.email, subject, m, paymentId); return m; }
}

/** Runs one staff decision. The database functions lock the payment, so an approval cannot happen twice. */
export async function runAction(userId: string, input: { id: string; action: PayidAction; note: string; amount?: number | undefined }) {
  const label = await actorLabel(userId);
  const fail = (e: { message: string } | null) => { if (e) throw new Error(e.message); };
  let emailWarning: string | null = null;
  if (input.action === "approve") {
    const r = await supabaseAdmin.rpc("payid_approve", { pid: input.id, actor: userId, actor_label: label, charge: (input.amount ?? null) as never, note: input.note });
    fail(r.error);
    try { const mail = await (await import("./notify.server")).paymentEmails(r.data as string); emailWarning = mail?.lastError || null; } catch (e) { emailWarning = (e as Error).message; }
  } else if (input.action === "verify" || input.action === "reject") {
    fail((await supabaseAdmin.rpc("payid_set_status", { pid: input.id, new_status: input.action === "verify" ? "verifying" : "rejected", actor: userId, actor_label: label, note: input.note })).error);
    if (input.action === "reject") emailWarning = await rejectionEmail(input.id);
  } else if (input.action === "refund") {
    fail((await supabaseAdmin.rpc("payid_refund", { pid: input.id, actor: userId, actor_label: label, note: input.note })).error);
  } else {
    fail((await supabaseAdmin.rpc("payid_add_note", { pid: input.id, actor: userId, actor_label: label, note: input.note })).error);
  }
  return { ok: true as const, emailWarning };
}
