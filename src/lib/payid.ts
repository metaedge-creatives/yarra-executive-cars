/** PayID payment workflow rules shared by the website, the admin panel and the server. */
export const PAYID_STATUSES = ["pending", "submitted", "verifying", "paid", "rejected", "refunded"] as const;
export type PayidStatus = (typeof PAYID_STATUSES)[number];

export const PAYID_STATUS_LABELS: Record<PayidStatus, string> = {
  pending: "Pending Payment",
  submitted: "Payment Submitted",
  verifying: "Under Verification",
  paid: "Paid",
  rejected: "Rejected",
  refunded: "Refunded",
};

export const payidStatusLabel = (s: string | null | undefined) => PAYID_STATUS_LABELS[s as PayidStatus] ?? "Pending Payment";

export const RECEIPT_BUCKET = "payment-receipts";
export const RECEIPT_MAX_BYTES = 5 * 1024 * 1024;
export const RECEIPT_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };
export const RECEIPT_ACCEPT = Object.keys(RECEIPT_TYPES).join(",");

/** Why a receipt file cannot be accepted, or null when it is fine. */
export function receiptProblem(mime: string, size: number): string | null {
  if (!RECEIPT_TYPES[mime]) return "Upload a JPG, PNG or WebP image, or a PDF.";
  if (!(size > 0)) return "That file is empty.";
  if (size > RECEIPT_MAX_BYTES) return "The file is larger than 5 MB.";
  return null;
}

/** The real file type read from the first bytes, so a renamed file is not trusted. */
export function sniffReceipt(b: Uint8Array): string | null {
  const at = (i: number, ...v: number[]) => v.every((x, n) => b[i + n] === x);
  if (at(0, 0xff, 0xd8, 0xff)) return "image/jpeg";
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "image/png";
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return "image/webp";
  if (at(0, 0x25, 0x50, 0x44, 0x46, 0x2d)) return "application/pdf";
  return null;
}

/** A customer may add or replace a receipt only before the team starts checking it. */
export const canUploadReceipt = (status: string) => status === "pending" || status === "submitted" || status === "rejected";

export type PayidAction = "verify" | "approve" | "reject" | "refund" | "note";

/** What the team may do with a payment in a given status. A paid payment can never be approved again. */
export function payidActionAllowed(status: string, action: PayidAction): boolean {
  const open = status === "pending" || status === "submitted" || status === "verifying" || status === "rejected";
  if (action === "note") return true;
  if (action === "refund") return status === "paid";
  if (action === "approve") return open;
  if (action === "reject") return open && status !== "rejected";
  return open && status !== "verifying";
}
