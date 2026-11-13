import { describe, expect, it } from "vitest";
import { contactSchema } from "../lib/contact-schema";
const valid = { name: "Test Guest", email: "guest@example.com", phone: "", enquiry_type: "Journey enquiry", message: "An airport transfer enquiry." };
describe("contact input validation", () => {
  it("accepts a complete enquiry and trims surrounding spaces", () => {
    expect(contactSchema.parse({ ...valid, name: " Test Guest " }).name).toBe("Test Guest");
  });
  it("rejects invalid addresses and unsupported enquiry types", () => {
    expect(contactSchema.safeParse({ ...valid, email: "invalid" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, enquiry_type: "unknown" }).success).toBe(false);
  });
  it("rejects overlong messages and invalid phone input", () => {
    expect(contactSchema.safeParse({ ...valid, message: "x".repeat(2001) }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, phone: "<script>" }).success).toBe(false);
  });
});