// Maps admin paths to the module key a team member needs. null = owner (admin) only. "*" = any portal user.
export function moduleForPath(p: string): string | null {
  const path = p.replace(/\/$/, "") || "/admin";
  if (path === "/admin" || path === "/admin/reports") return "reports";
  const seg = path.split("/")[2] ?? "";
  const map: Record<string, string | null> = {
    bookings: "bookings", chats: "chats", messages: "messages", leads: "leads", pipeline: "pipeline", customers: "customers",
    invoices: "invoices", website: "website", receipts: "receipts", payid: "receipts", "email-center": "email", marketing: "email", notifications: "*", profile: "*",
    fleet: "fleet", "fleet-cards": "fleet", captcha: null, payments: null, fares: null, settings: null, team: null, traffic: null,
  };
  return map[seg] ?? null;
}

export const LOCKED: string[] = [];

export function canOpen(path: string, isAdmin: boolean, modules: string[]) {
  if (LOCKED.some((l) => path.startsWith(l))) return false;
  if (isAdmin) return true;
  const m = moduleForPath(path);
  return m === "*" || (m !== null && modules.includes(m));
}
