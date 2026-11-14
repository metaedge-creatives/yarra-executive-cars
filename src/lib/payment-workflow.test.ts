import { describe, expect, it } from "vitest";
import { paymentDocument, paymentStatus } from "./payment-workflow";
describe("Customer payment documents", () => {
  it("cash selection sends an unpaid invoice, not a receipt", () => { expect(paymentDocument("cash", false)).toBe("invoice"); expect(paymentStatus("cash", false)).toBe("awaiting cash"); });
  it("confirmed card payments send a receipt", () => { expect(paymentDocument("card", true)).toBe("receipt"); expect(paymentDocument("card", false)).toBeNull(); });
  it("cash becomes paid only after collection", () => { expect(paymentStatus("cash", true)).toBe("paid"); });
});