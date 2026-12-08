import { describe, expect, it } from "vitest";
import { paymentInstructions, paymentMethodLine, payeeDetailsText } from "./payment-instructions";

const payee = { payid: "0400 000 000", payid_name: "Yarra Executive Cars", bank_account_name: "ZAHID A", bank_bsb: "014 111", bank_account_number: "822 379 558", bank_details: "" };

describe("PayID and bank transfer instructions", () => {
  it("gives the PayID, its name and the booking number as reference", () => {
    expect(paymentInstructions("PayID", payee, "YEC-100012")?.rows).toEqual([["PayID", "0400 000 000"], ["PayID name", "Yarra Executive Cars"], ["Reference", "YEC-100012"]]);
  });
  it("gives account name, BSB and account number for EFT", () => {
    expect(paymentInstructions("eft", payee, "YEC-100012")?.rows).toEqual([["Account name", "ZAHID A"], ["BSB", "014 111"], ["Account number", "822 379 558"], ["Reference", "YEC-100012"]]);
  });
  it("shows nothing for a PayID customer until a PayID is saved", () => {
    expect(paymentInstructions("payid", { ...payee, payid: " " }, "YEC-1")).toBeNull();
  });
  it("shows nothing for card, cash or Cab Charge", () => {
    for (const m of ["Card", "Cash", "Cab Charge", "", null]) expect(paymentInstructions(m, payee, "YEC-1")).toBeNull();
  });
  it("writes the email line and invoice block from the saved details", () => {
    expect(paymentMethodLine("PayID", "payid", payee)).toBe("PayID: 0400 000 000, PayID name Yarra Executive Cars");
    expect(paymentMethodLine("Cash", "cash", payee)).toBe("Cash");
    expect(payeeDetailsText(payee)).toBe("PayID: 0400 000 000 (Yarra Executive Cars)\nAccount name: ZAHID A\nBSB: 014 111\nAccount number: 822 379 558");
    expect(payeeDetailsText({})).toBe("");
  });
});
