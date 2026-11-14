import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard, CalendarCheck, Mail, Calculator, CreditCard, Globe, LogOut, PanelLeftClose, PanelLeftOpen, ExternalLink,
  Activity, Contact2, KanbanSquare, Users, CarFront, FileText, Receipt, Megaphone, BarChart3, Settings, UserRound, ShieldCheck, Menu, X, MessagesSquare, ChevronDown, Inbox,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { canOpen } from "@/lib/access";
import { Notifications } from "./Notifications";
import { AppDialogHost } from "@/components/ui/app-dialog";
import { Route as AdminRoute } from "@/routes/_authenticated/admin";
import { Toaster } from "@/components/ui/sonner";

const GROUPS = [
  { group: "Overview", items: [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { to: "/admin/reports", label: "Reports", icon: BarChart3 },
    { to: "/admin/traffic", label: "Website traffic", icon: Activity },
  ] },
  { group: "Sales & operations", items: [
    { to: "/admin/leads", label: "Leads", icon: Contact2 },
    { to: "/admin/pipeline", label: "Pipeline", icon: KanbanSquare },
    { to: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
    { to: "/admin/customers", label: "Customers", icon: Users },
    { to: "/admin/fleet", label: "Chauffeurs & Fleet", icon: CarFront },
    { to: "/admin/messages", label: "Form submissions", icon: Inbox },
    { to: "/admin/chats", label: "Live chat", icon: MessagesSquare },
  ] },
  { group: "Finance & growth", items: [
    { to: "/admin/invoices", label: "Quotes & Invoices", icon: FileText },
    { to: "/admin/receipts", label: "Payments & Receipts", icon: Receipt },
    { to: "/admin/payments", label: "Online payments", icon: CreditCard },
    { to: "/admin/fares", label: "Fare settings", icon: Calculator },
    { to: "/admin/email-center", label: "Email center", icon: Mail },
    { to: "/admin/marketing", label: "Email marketing", icon: Megaphone },
  ] },
  { group: "Content & settings", items: [
    { to: "/admin/website", label: "Website editor", icon: Globe },
    { to: "/admin/settings", label: "Settings", icon: Settings },
    { to: "/admin/team", label: "Team & access", icon: ShieldCheck },
    { to: "/admin/profile", label: "Profile", icon: UserRound },
  ] },
] as const;

const moduleHidden = (to: string) => !["/admin/blog"].includes(to);
const MKT_SUB = [
  { to: "/admin/marketing", label: "Overview" }, { to: "/admin/marketing/campaigns", label: "Campaigns" },
  { to: "/admin/marketing/templates", label: "Templates" }, { to: "/admin/marketing/audience", label: "Audience" },
  { to: "/admin/marketing/integrations", label: "Integrations" },
] as const;

export function AdminLayout() {
  const { isAdmin, modules } = AdminRoute.useRouteContext();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { data: profile } = useQuery({
    queryKey: ["admin", "my-profile"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return null;
      const p = (await supabase.from("profiles").select("full_name,avatar_url").eq("id", u.user.id).maybeSingle()).data;
      return { full_name: p?.full_name ?? null, avatar_url: p?.avatar_url ?? null, email: u.user.email ?? "" };
    },
  });
  const displayName = profile?.full_name?.trim() || profile?.email || "Team member";

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menuOpen]);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="admin-portal admin-bg flex min-h-screen text-foreground">
      <Toaster position="top-right" />
      <AppDialogHost />
      <aside
        className={`print:hidden fixed inset-y-0 left-0 z-40 flex h-screen shrink-0 flex-col transition-transform lg:sticky lg:top-0 lg:translate-x-0 ${mobile ? "translate-x-0" : "-translate-x-full"} border-r border-primary/15 admin-side backdrop-blur-xl transition-[width] duration-500 ${collapsed ? "w-[76px]" : "w-64"}`}
      >
        <div className="px-3 py-5">
          <div
            className={`flex items-center gap-3 rounded-full border border-primary/30 py-2 admin-brand-pill ${collapsed ? "justify-center px-1" : "px-3"}`}
                      >
            <span className="grid size-14 shrink-0 place-items-center">
              <img src="/favicon.svg" alt="" className="admin-brand-mark size-12" />
            </span>
            {!collapsed && (
              <span className="flex min-w-0 flex-col leading-none">
                <span className="font-display text-[1.05rem] font-semibold tracking-[0.14em] text-primary-foreground">YARRA</span>
                <span className="mt-1 whitespace-nowrap font-display text-[0.7rem] font-medium uppercase tracking-[0.16em] text-primary-foreground/80">
                  Executive Cars
                </span>
              </span>
            )}
          </div>
        </div>
        <nav className="admin-scroll flex-1 overflow-y-auto px-3 pb-4">
          {GROUPS.map((g) => (
            <div key={g.group} className="mb-4">
              {!collapsed && <p className="mb-1.5 px-3 font-display text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{g.group}</p>}
              <div className="space-y-1">
                {g.items.map((item) => {
                  const active = "exact" in item ? path === item.to || path === item.to + "/" : path.startsWith(item.to);
                  if (!canOpen(item.to, isAdmin, modules)) {
                    if (!isAdmin && moduleHidden(item.to)) return null;
                    return (
                      <span
                        key={item.to}
                        title={`${item.label} (coming soon)`}
                        aria-disabled="true"
                        className="flex cursor-not-allowed select-none items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] text-muted-foreground"
                      >
                        <item.icon className="size-[1.05rem] shrink-0" />
                        {!collapsed && <span className="font-display font-medium">{item.label}</span>}
                      </span>
                    );
                  }
                  return (
                    <div key={item.to}>
                    <Link
                      to={item.to}
                      title={item.label}
                      onClick={() => setMobile(false)}
                      className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition-all duration-500 ${
                        active ? "admin-accent text-primary-foreground admin-accent-shadow" : "text-muted-foreground hover:bg-primary/[0.07] hover:text-foreground"
                      }`}
                    >
                      <item.icon className="size-[1.05rem] shrink-0" />
                      {!collapsed && <span className="font-display font-medium">{item.label}</span>}
                                          </Link>
                    {item.to === "/admin/marketing" && active && !collapsed && (
                      <div className="ml-6 mt-1 space-y-0.5 border-l border-primary/20 pl-3">
                        {MKT_SUB.map((sub) => {
                          const on = sub.to === "/admin/marketing" ? path.replace(/\/$/, "") === sub.to : path.startsWith(sub.to);
                          return <Link key={sub.to} to={sub.to} onClick={() => setMobile(false)} className={`block rounded-lg px-3 py-1.5 text-sm transition-colors duration-500 ${on ? "bg-primary/15 font-semibold text-primary" : "text-muted-foreground hover:text-foreground"}`}>{sub.label}</Link>;
                        })}
                      </div>
                    )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="space-y-1 border-t border-primary/10 px-3 py-4">
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] text-muted-foreground hover:text-primary">
            <ExternalLink className="size-4 shrink-0" /> {!collapsed && "View website"}
          </a>
          <button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] text-muted-foreground hover:text-primary">
            <LogOut className="size-4 shrink-0" /> {!collapsed && "Sign out"}
          </button>
          <button onClick={() => setCollapsed((c) => !c)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] text-muted-foreground hover:text-primary" aria-label="Toggle menu">
            {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />} {!collapsed && "Collapse"}
          </button>
        </div>
      </aside>
      {mobile && <button aria-label="Close menu" onClick={() => setMobile(false)} className="fixed inset-0 z-30 bg-foreground/30 lg:hidden"><X className="absolute right-4 top-4 size-6 text-primary-foreground" /></button>}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-primary/10 admin-side px-6 py-4 backdrop-blur-xl sm:px-10 print:hidden">
          <button onClick={() => setMobile(true)} className="mr-3 text-muted-foreground lg:hidden" aria-label="Open menu"><Menu className="size-5" /></button>
          <p className="font-display text-xs uppercase tracking-[0.22em] text-muted-foreground">Yarra Executive Cars</p>
          <div className="flex items-center gap-2">
          <Notifications />
          <div className="relative" ref={menuRef}>
            <button onClick={() => setMenuOpen((o) => !o)} className="flex items-center gap-3 rounded-full py-1 pl-1 pr-2 transition-colors duration-300 hover:bg-primary/10">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="size-9 rounded-full object-cover ring-1 ring-primary/40" />
              ) : (
                <span className="grid size-9 place-items-center rounded-full admin-accent font-display text-sm font-semibold text-primary-foreground">
                  {displayName.charAt(0).toUpperCase()}
                </span>
              )}
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-medium text-foreground">{displayName}</span>
                <span className="block text-[0.6rem] uppercase tracking-widest text-muted-foreground">{isAdmin ? "Administrator" : "Team member"}</span>
              </span>
              <ChevronDown className={`size-4 text-muted-foreground transition-transform duration-300 ${menuOpen ? "rotate-180" : ""}`} />
            </button>
            {menuOpen && (
              <div className="admin-glass absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-primary/20 py-1.5 shadow-xl">
                <Link to="/admin/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary">
                  <UserRound className="size-4" /> Profile settings
                </Link>
                <button onClick={signOut} className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary">
                  <LogOut className="size-4" /> Log out
                </button>
              </div>
            )}
          </div>
          </div>
        </header>
        <main key={path} className="admin-page-enter px-6 py-8 sm:px-10 sm:py-10">
          {path.startsWith("/admin/email-center") && <nav aria-label="Email center views" className="mb-6 flex flex-wrap gap-2">{([["/admin/email-center","Delivery log"],["/admin/email-center/templates","Templates"],["/admin/email-center/settings","Sender settings"]] as const).map(([to,label])=><Link key={to} to={to} className={`admin-tab ${path===to ? "admin-tab-on" : ""}`}>{label}</Link>)}</nav>}
          {path.startsWith("/admin/website") && <nav aria-label="Website editor views" className="mb-6 flex flex-wrap gap-2">{([["/admin/website","Pages"],["/admin/website/blogs","Blogs"],["/admin/website/media","Media"]] as const).map(([to,label])=><Link key={to} to={to} className={`admin-tab ${path===to ? "admin-tab-on" : ""}`}>{label}</Link>)}</nav>}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
