import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { AudienceCtx } from "./marketing";

async function all<T>(table: string, cols = "*", order = "created_at"): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from as any)(table).select(cols).order(order, { ascending: false }).range(from, from + 999);
    if (error) throw error;
    out.push(...((data ?? []) as T[]));
    if (!data || data.length < 1000) break;
  }
  return out;
}

export const useMktContacts = () => useQuery({ queryKey: ["admin", "mkt_contacts"], queryFn: () => all<AudienceCtx["contacts"][number]>("mkt_contacts") });
export const useMktGroups = () => useQuery({ queryKey: ["admin", "mkt_groups"], queryFn: () => all<AudienceCtx["groups"][number]>("mkt_groups") });
export const useMktMembers = () => useQuery({ queryKey: ["admin", "mkt_group_members"], queryFn: () => all<{ group_id: string; contact_id: string }>("mkt_group_members", "group_id,contact_id") });
export const useMktCampaigns = () => useQuery({ queryKey: ["admin", "mkt_campaigns"], queryFn: () => all<import("./marketing").Campaign>("mkt_campaigns") });
export const useMktSends = () => useQuery({ queryKey: ["admin", "mkt_sends"], queryFn: () => all<import("./marketing").Send>("mkt_sends") });
export const useMktTemplates = () => useQuery({ queryKey: ["admin", "mkt_templates"], queryFn: () => all<{ id: string; name: string; category: string; subject: string; design: unknown; created_at: string; updated_at: string }>("mkt_templates") });

export function useAudienceCtx(): AudienceCtx | null {
  const c = useMktContacts(), g = useMktGroups(), m = useMktMembers();
  const l = useQuery({ queryKey: ["admin", "mkt_leads_lite"], queryFn: () => all<{ email: string | null; status: string }>("leads", "email,status,created_at") });
  const b = useQuery({ queryKey: ["admin", "mkt_bookings_lite"], queryFn: () => all<{ email: string; created_at: string }>("bookings", "email,created_at") });
  if (!c.data || !g.data || !m.data || !l.data || !b.data) return null;
  return { contacts: c.data, groups: g.data, members: m.data, leads: l.data, bookings: b.data };
}

export function campaignStats(sends: import("./marketing").Send[]) {
  const sent = sends.filter((s) => s.status === "sent");
  const opened = sent.filter((s) => s.opened_at).length;
  const clicked = sent.filter((s) => s.clicked_at).length;
  return {
    total: sends.length, sent: sent.length, failed: sends.filter((s) => s.status === "failed").length, queued: sends.filter((s) => s.status === "queued").length,
    opened, clicked, opens: sent.reduce((a, s) => a + s.open_count, 0), clicks: sent.reduce((a, s) => a + s.click_count, 0),
    unsubscribed: sends.filter((s) => s.unsubscribed_at).length,
  };
}
