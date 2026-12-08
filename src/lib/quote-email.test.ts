import { describe, expect, it } from "vitest";
import { docEmailHtml } from "./pdf";

describe("branded quotation email", () => {
  it("includes the Yarra logo, brand colour, quotation total and PDF note", () => {
    const html = docEmailHtml({ name: "Alex", heading: "Your quote Q-1001", body: "Thank you for your enquiry.", amount: "$250.00 AUD", quote: true });
    expect(html).toContain("yarra-email-logo.png");
    expect(html).toContain("#306F91");
    expect(html).toContain("$250.00 AUD");
    expect(html).toContain("quotation is attached as a PDF");
  });
  it("escapes customer-supplied text in the branded message", () => {
    const html = docEmailHtml({ name: "<Alex>", heading: "Quote", body: "<script>alert(1)</script>" });
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });
});

describe("invoice email payment details", () => {
  it("lists the saved PayID and bank details on invoices, never on quotes", () => {
    const pay = "PayID: 0400 000 000 (Yarra)\nBSB: 014 111";
    expect(docEmailHtml({ name: "Alex", heading: "Invoice INV-1", body: "Attached.", pay })).toContain("0400 000 000 (Yarra)");
    expect(docEmailHtml({ name: "Alex", heading: "Quote", body: "Attached.", pay, quote: true })).not.toContain("0400 000 000");
  });
});
