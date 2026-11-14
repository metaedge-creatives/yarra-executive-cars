import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Lead = Tables<"leads">;
export type Booking = Tables<"bookings">;
export type Invoice = Tables<"invoices">;
export type Payment = Tables<"payments">;
export type Chauffeur = Tables<"chauffeurs">;
export type Vehicle = Tables<"vehicles">;
export type Company = Tables<"company_settings">;

export const LEAD_STAGES = ["new", "contacted", "quoted", "won", "lost"] as const;
export const LEAD_SOURCES = ["contact", "footer", "phone", "referral", "website", "manual"] as const;

export const money = (n: number | string | null | undefined) =>
  new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(Number(n ?? 0));

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function useTable<T>(table: string, order = "created_at") {
  return useQuery({
    queryKey: ["admin", table],
    queryFn: async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase.from as any)(table).select("*").order(order, { ascending: false });
      if (error) throw error;
      return (data ?? []) as T[];
    },
  });
}

export const useLeads = () => useTable<Lead>("leads");
export const useBookings = () => useTable<Booking>("bookings");
export const useInvoices = () => useTable<Invoice>("invoices");
export const usePayments = () => useTable<Payment>("payments");
export const useChauffeurs = () => useTable<Chauffeur>("chauffeurs");
export const useVehicles = () => useTable<Vehicle>("vehicles");

export function useCompany() {
  return useQuery({
    queryKey: ["admin", "company_settings"],
    queryFn: async () => { const { data, error } = await supabase.from("company_settings").select("*").eq("id", 1).maybeSingle(); if (error) throw error; return data; },
  });
}

export type Customer = { key: string; name: string; email: string; phone: string | null; bookings: number; value: number; last: string; type: "New" | "Returning" };

export type CustomerRow = Tables<"customers">;
export const useCustomerRows = () => useTable<CustomerRow>("customers");

export function buildCustomers(bookings: Booking[], imported: CustomerRow[] = []): Customer[] {
  const map = new Map<string, Customer>();
  for (const b of bookings) {
    const key = (b.email || b.name).toLowerCase().trim();
    const c = map.get(key) ?? { key, name: b.name, email: b.email, phone: b.phone, bookings: 0, value: 0, last: b.created_at, type: "New" as const };
    c.bookings += 1;
    if (b.status !== "cancelled") c.value += Number(b.fare ?? 0);
    if (b.created_at > c.last) c.last = b.created_at;
    c.type = c.bookings > 1 ? "Returning" : "New";
    map.set(key, c);
  }
  for (const r of imported) {
    const key = (r.email || r.name).toLowerCase().trim();
    const c = map.get(key);
    if (c) { if (!c.phone && r.phone) c.phone = r.phone; continue; }
    map.set(key, { key, name: r.name, email: r.email ?? "", phone: r.phone, bookings: 0, value: 0, last: r.created_at, type: "New" });
  }
  return [...map.values()].sort((a, b) => b.value - a.value);
}

export function downloadCsv(filename: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const heads = Object.keys(rows[0] ?? {});
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [heads.join(","), ...rows.map((r) => heads.map((h) => esc(r[h])).join(","))].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = filename;
  a.click();
}

export const CHART_COLORS = ["var(--primary)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
