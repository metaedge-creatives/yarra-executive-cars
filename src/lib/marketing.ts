import type { Tables } from "@/integrations/supabase/types";
import { DEFAULT_STYLE, newBlock, parseDesign, uid, type EmailDesign } from "./email-design";

export type Contact = Tables<"mkt_contacts">;
export type Group = Tables<"mkt_groups">;
export type Campaign = Tables<"mkt_campaigns">;
export type Send = Tables<"mkt_sends">;

export type Rule = { field: "source" | "tag" | "status" | "added_within" | "lead_stage" | "booked_within"; value: string };
export type Audience = { all?: boolean; groups?: string[]; exclude?: string[] };

export const RULE_FIELDS: { k: Rule["field"]; l: string; hint: string }[] = [
  { k: "tag", l: "Has tag", hint: "e.g. vip" },
  { k: "source", l: "Came from", hint: "booking, lead, form, import, manual" },
  { k: "lead_stage", l: "Lead stage is", hint: "new, contacted, quoted, won, lost" },
  { k: "booked_within", l: "Booked in the last (days)", hint: "90" },
  { k: "added_within", l: "Added in the last (days)", hint: "30" },
];

export type AudienceCtx = { contacts: Contact[]; groups: Group[]; members: { group_id: string; contact_id: string }[]; leads: { email: string | null; status: string }[]; bookings: { email: string; created_at: string }[] };

function matchRule(c: Contact, r: Rule, ctx: AudienceCtx) {
  const v = r.value.trim().toLowerCase();
  const days = (n: string) => Date.now() - Number(n || 0) * 864e5;
  switch (r.field) {
    case "tag": return c.tags.some((t) => t.toLowerCase() === v);
    case "source": return c.source.toLowerCase() === v;
    case "status": return c.status === v;
    case "added_within": return new Date(c.created_at).getTime() >= days(v);
    case "lead_stage": return ctx.leads.some((l) => l.status === v && (l.email ?? "").toLowerCase().trim() === c.email);
    case "booked_within": return ctx.bookings.some((b) => b.email.toLowerCase().trim() === c.email && new Date(b.created_at).getTime() >= days(v));
  }
}

export function groupContacts(g: Group, ctx: AudienceCtx): Contact[] {
  if (g.kind === "smart") {
    const rules = (g.rules as Rule[]) ?? [];
    return rules.length ? ctx.contacts.filter((c) => rules.every((r) => matchRule(c, r, ctx))) : [];
  }
  const ids = new Set(ctx.members.filter((m) => m.group_id === g.id).map((m) => m.contact_id));
  return ctx.contacts.filter((c) => ids.has(c.id));
}

export function resolveAudience(a: Audience, ctx: AudienceCtx): Contact[] {
  let list: Contact[];
  if (a.all) list = ctx.contacts;
  else {
    const map = new Map<string, Contact>();
    for (const gid of a.groups ?? []) { const g = ctx.groups.find((x) => x.id === gid); if (g) for (const c of groupContacts(g, ctx)) map.set(c.id, c); }
    list = [...map.values()];
  }
  const ex = new Set<string>();
  for (const gid of a.exclude ?? []) { const g = ctx.groups.find((x) => x.id === gid); if (g) for (const c of groupContacts(g, ctx)) ex.add(c.id); }
  return list.filter((c) => c.status === "subscribed" && !ex.has(c.id));
}

export function campaignDesign(c: Pick<Campaign, "design" | "legacy_body">): EmailDesign {
  const d = c.design as EmailDesign | null;
  if (d && d.v === 2 && Array.isArray(d.blocks)) return { ...d, style: { ...DEFAULT_STYLE, ...d.style } };
  if (c.legacy_body) return { v: 2, preheader: "", style: DEFAULT_STYLE, blocks: [newBlock("header"), { id: uid(), type: "text", html: c.legacy_body.split(/\n{2,}/).map((p) => `<p>${p.replace(/</g, "&lt;").replace(/\n/g, "<br/>")}</p>`).join("") }, newBlock("footer")] };
  return parseDesign("");
}

export const MERGE_TAGS = ["{{first_name}}", "{{last_name}}", "{{name}}", "{{email}}", "{{company}}"];
export const SAMPLE_CONTACT = { first_name: "Sarah", last_name: "Mitchell", name: "Sarah Mitchell", email: "sarah@example.com", company: "Acme Pty Ltd" };

export const contactData = (c: Pick<Contact, "first_name" | "last_name" | "email" | "company">) => ({
  first_name: c.first_name || "there", last_name: c.last_name, name: [c.first_name, c.last_name].filter(Boolean).join(" ") || "there", email: c.email, company: c.company ?? "",
});

export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);

export const STATUS_BADGE: Record<string, string> = {
  draft: "bg-muted/10 text-muted-foreground/70 border-champagne/25",
  scheduled: "bg-sky-100 text-sky-700 border-sky-200",
  sending: "bg-primary/20 text-primary border-primary/40",
  sent: "bg-success-50 text-success-700 border-success-200",
  failed: "bg-destructive/15 text-destructive border-destructive/40",
};
