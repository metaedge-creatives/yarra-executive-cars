import type { Customer, Invoice } from "@/lib/admin-data";

export function customerDocuments(customer: Pick<Customer, "email" | "name">, invoices: Invoice[], bookingIds: string[] = []) {
  const email = customer.email.trim().toLowerCase();
  return invoices.filter(i => (i.booking_id && bookingIds.includes(i.booking_id)) || (email
    ? i.customer_email?.trim().toLowerCase() === email
    : !i.customer_email?.trim() && i.customer_name.trim().toLowerCase() === customer.name.trim().toLowerCase()));
}