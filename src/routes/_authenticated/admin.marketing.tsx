import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { apiOrigin } from "@/lib/api-base";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LayoutDashboard, Send, LayoutTemplate, Users, Plug } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { startCampaign, sendCampaignBatch } from "@/lib/marketing.functions";

export const Route = createFileRoute("/_authenticated/admin/marketing")({ component: MarketingLayout });

export const MKT_TABS = [
  { to: "/admin/marketing", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/marketing/campaigns", label: "Campaigns", icon: Send },
  { to: "/admin/marketing/templates", label: "Templates", icon: LayoutTemplate },
  { to: "/admin/marketing/audience", label: "Audience", icon: Users },
  { to: "/admin/marketing/integrations", label: "Integrations", icon: Plug },
] as const;

function MarketingLayout() {
  const path = useRouterState({ select: (s) => s.location.pathname.replace(/\/$/, "") });
  const qc = useQueryClient();
  const start = useServerFn(startCampaign), batch = useServerFn(sendCampaignBatch);
  // Sends scheduled campaigns that are due while the portal is open (checked every minute).
  useEffect(() => {
    let busy = false;
    const tick = async () => {
      if (busy) return; busy = true;
      try {
        const { data } = await supabase.from("mkt_campaigns").select("id,status,base_url").eq("status", "scheduled").lte("scheduled_at", new Date().toISOString());
        for (const c of data ?? []) {
          if (c.status === "scheduled") { const r = await start({ data: { id: c.id, base: c.base_url || apiOrigin() } }); if (!r.ok) { await supabase.from("mkt_campaigns").update({ status: "failed", error: r.error }).eq("id", c.id); continue; } }
          for (let i = 0; i < 100; i++) { const b = await batch({ data: { id: c.id } }); if (!b.ok || !b.remaining || !b.sent) break; }
          qc.invalidateQueries({ queryKey: ["admin"] });
        }
      } finally { busy = false; }
    };
    tick(); const t = setInterval(tick, 60_000); return () => clearInterval(t);
  }, [start, batch, qc]);
  const editing = /\/(campaigns|templates)\/[^/]+$/.test(path);
  return (
    <div>
      {!editing && (
        <div className="mb-8 flex gap-1 overflow-x-auto rounded-2xl border border-primary/15 bg-card/60 p-1.5">
          {MKT_TABS.map((t) => {
            const active = "exact" in t ? path === t.to : path.startsWith(t.to);
            return (
              <Link key={t.to} to={t.to} className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-display tracking-wide transition-all duration-500 ${active ? "bg-primary text-primary-foreground text-foreground shadow-primary" : "text-muted-foreground/70 hover:bg-primary/10 hover:text-foreground"}`}>
                <t.icon className="size-4" />{t.label}
              </Link>
            );
          })}
        </div>
      )}
      <Outlet />
    </div>
  );
}
