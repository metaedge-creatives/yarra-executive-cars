import { describe, expect, it } from "vitest";
import { customerDocuments } from "./customer-documents";
import type { Invoice } from "./admin-data";
const invoice = (id: string, email: string | null, name = "Alex", booking: string | null = null): Invoice => ({ id, customer_email: email, customer_name: name, booking_id: booking, admin_fee_percent: 0, created_at: "2026-11-14", discount: 0, due_at: null, gst_percent: 10, issued_at: "2026-11-14", items: [], kind: "invoice", notes: null, number: id, paid_at: null, sent_at: null, status: "draft", subtotal: 100, total: 110 });
describe("customer documents", () => {
  it("matches the customer's email regardless of casing and excludes namesakes", () => {
    expect(customerDocuments({ email: " Alex@example.test ", name: "Alex" }, [invoice("own", "alex@example.test"), invoice("other", "other@example.test")]).map(i => i.id)).toEqual(["own"]);
  });
  it("includes invoices linked to the customer's booking", () => {
    expect(customerDocuments({ email: "alex@example.test", name: "Alex" }, [invoice("linked", null, "Passenger", "booking-1")], ["booking-1"]).map(i => i.id)).toEqual(["linked"]);
  });
});