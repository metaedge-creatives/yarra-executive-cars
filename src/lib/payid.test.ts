import { describe, expect, it } from "vitest";
import { PAYID_STATUS_LABELS, canUploadReceipt, payidActionAllowed, receiptProblem, sniffReceipt, RECEIPT_MAX_BYTES } from "./payid";
import { paymentInstructions } from "./payment-instructions";

describe("PayID payment workflow", () => {
  it("uses the six requested statuses", () => {
    expect(Object.values(PAYID_STATUS_LABELS)).toEqual(["Pending Payment", "Payment Submitted", "Under Verification", "Paid", "Rejected", "Refunded"]);
  });
  it("never lets a paid or refunded payment be approved again", () => {
    expect(payidActionAllowed("paid", "approve")).toBe(false);
    expect(payidActionAllowed("refunded", "approve")).toBe(false);
    expect(payidActionAllowed("submitted", "approve")).toBe(true);
  });
  it("refunds only a paid payment and rejects only an open one", () => {
    expect(payidActionAllowed("paid", "refund")).toBe(true);
    expect(payidActionAllowed("submitted", "refund")).toBe(false);
    expect(payidActionAllowed("paid", "reject")).toBe(false);
    expect(payidActionAllowed("verifying", "reject")).toBe(true);
  });
  it("accepts a receipt only before verification starts", () => {
    expect(["pending", "submitted", "rejected"].map(canUploadReceipt)).toEqual([true, true, true]);
    expect(["verifying", "paid", "refunded"].map(canUploadReceipt)).toEqual([false, false, false]);
  });
  it("validates receipt type and size", () => {
    expect(receiptProblem("image/png", 2000)).toBeNull();
    expect(receiptProblem("application/pdf", RECEIPT_MAX_BYTES)).toBeNull();
    expect(receiptProblem("application/pdf", RECEIPT_MAX_BYTES + 1)).toMatch(/5 MB/);
    expect(receiptProblem("text/html", 2000)).toMatch(/JPG/);
    expect(receiptProblem("image/png", 0)).toMatch(/empty/);
  });
  it("reads the real file type from its first bytes", () => {
    expect(sniffReceipt(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(sniffReceipt(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]))).toBe("application/pdf");
    expect(sniffReceipt(new TextEncoder().encode("<html><script>"))).toBeNull();
  });
  it("shows the exact AUD amount with the PayID and reference", () => {
    const rows = paymentInstructions("PayID", { payid: "0400 000 000", payid_name: "Yarra Executive Cars" }, "YEC-100012", 250)?.rows;
    expect(rows).toEqual([["PayID", "0400 000 000"], ["PayID name", "Yarra Executive Cars"], ["Amount (AUD)", "$250.00"], ["Reference", "YEC-100012"]]);
  });
});
