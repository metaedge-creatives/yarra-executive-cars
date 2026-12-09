import { Link, Outlet, useNavigate, useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard, CalendarCheck, Mail, Calculator, CreditCard, Globe, LogOut, PanelLeftClose, PanelLeftOpen, ExternalLink,
  Activity, Contact2, KanbanSquare, Users, CarFront, LayoutGrid, Fingerprint, FileText, Receipt, Smartphone, Megaphone, BarChart3, Settings, UserRound, ShieldCheck, Menu, X, MessagesSquare, ChevronDown, Inbox, Search, Plus,
  Newspaper, MapPin,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { canOpen } from "@/lib/access";
import { clearPortalAccess } from "@/lib/admin-access";
import { Notifications } from "./Notifications";
import { AppDialogHost } from "@/components/ui/app-dialog";
import { Route as AdminRoute } from "@/routes/_authenticated/admin";
import { Toaster } from "@/components/ui/sonner";
import { useStackedTables } from "./stack-tables";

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
    { to: "/admin/fleet-cards", label: "Fleet page cars", icon: LayoutGrid },
    { to: "/admin/messages", label: "Form submissions", icon: Inbox },
    { to: "/admin/chats", label: "Live chat", icon: MessagesSquare },
  ] },
  { group: "Finance & growth", items: [
    { to: "/admin/invoices", label: "Quotes & Invoices", icon: FileText },
    { to: "/admin/receipts", label: "Payments & Receipts", icon: Receipt },
    { to: "/admin/payid", label: "PayID payments", icon: Smartphone },
    { to: "/admin/payments", label: "Online payments", icon: CreditCard },
    { to: "/admin/fares", label: "Fare settings", icon: Calculator },
    { to: "/admin/email-center", label: "Email center", icon: Mail },
    { to: "/admin/marketing", label: "Email marketing", icon: Megaphone },
  ] },
  { group: "Content & settings", items: [
    { to: "/admin/website/blogs", label: "Blogs", icon: Newspaper },
    { to: "/admin/website/locations", label: "Suburb pages", icon: MapPin },
    { to: "/admin/settings", label: "Settings", icon: Settings },
    { to: "/admin/captcha", label: "Captcha", icon: Fingerprint },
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
  const router = useRouter();
  const mainRef = useRef<HTMLElement>(null);
  useStackedTables(mainRef, path);
  useEffect(() => {
    const targets = GROUPS.flatMap((g) => g.items.map((i: { to: string }) => i.to));
    let cancelled = false; let n = 0;
    const idle = (cb: () => void) => ("requestIdleCallback" in window ? (window as any).requestIdleCallback(cb, { timeout: 1500 }) : setTimeout(cb, 200));
    const next = () => { if (cancelled || n >= targets.length) return; const to = targets[n++]; router.preloadRoute({ to } as any).catch(() => {}).finally(() => idle(next)); };
    const t = setTimeout(() => idle(next), 1200);
    return () => { cancelled = true; clearTimeout(t); };
  }, [router]);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [pill, setPill] = useState<{ top: number; height: number } | null>(null);
  useEffect(() => { try { setCollapsed(localStorage.getItem("yarra-admin-rail") === "1"); } catch { /* ignore */ } }, []);
  useEffect(() => { try { localStorage.setItem("yarra-admin-rail", collapsed ? "1" : "0"); } catch { /* ignore */ } }, [collapsed]);
  useLayoutEffect(() => {
    const measure = () => {
      const el = navRef.current?.querySelector<HTMLElement>("[data-active='true']");
      setPill(el ? { top: el.offsetTop, height: el.offsetHeight } : null);
    };
    measure();
    const t = window.setTimeout(measure, 460);
    return () => window.clearTimeout(t);
  }, [path, collapsed]);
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
  const allItems = GROUPS.flatMap((g) => g.items as readonly { to: string; label: string }[]);
  const currentLabel = [...allItems].sort((x, y) => y.to.length - x.to.length).find((i) => path === i.to || path.startsWith(i.to + "/"))?.label ?? "Dashboard";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const today = new Date().toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" });

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menuOpen]);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    clearPortalAccess();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="admin-portal admin-bg min-h-screen text-foreground">
      <Toaster position="top-right" />
      <AppDialogHost />
      <aside
        data-rail={collapsed ? "true" : "false"}
        className={`admin-side-float print:hidden ${mobile ? "is-open" : ""} ${collapsed ? "is-rail" : ""}`}
      >
        <div className="admin-side-head">
          <Link to="/admin" className="admin-side-brand" title="Yarra Executive Cars">
            <span className="admin-side-mark"><img src="/favicon.svg" alt="" className="admin-brand-mark size-11" /></span>
            <span className="admin-fade flex min-w-0 flex-col leading-tight">
              <span className="font-display text-[1.05rem] font-semibold tracking-[0.12em] text-foreground">YARRA</span>
              <span className="font-display text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Executive Cars</span>
            </span>
          </Link>
          <button onClick={() => setCollapsed((c) => !c)} className="admin-side-collapse" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand" : "Collapse"}>
            {collapsed ? <PanelLeftOpen className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
          </button>
        </div>
        <nav ref={navRef} className="admin-scroll relative flex-1 overflow-y-auto overflow-x-hidden">
          <span aria-hidden className="admin-snav-pill" style={pill ? { transform: `translateY(${pill.top}px)`, height: pill.height, opacity: 1 } : { opacity: 0 }} />
          {GROUPS.map((g) => (
            <div key={g.group} className="admin-snav-group">
              <p className="admin-side-group">{g.group}</p>
              {g.items.map((item) => {
                const active = "exact" in item ? path === item.to || path === item.to + "/" : (path === item.to || path.startsWith(item.to + "/"));
                if (!canOpen(item.to, isAdmin, modules)) {
                  if (!isAdmin && moduleHidden(item.to)) return null;
                  return (
                    <span key={item.to} title={`${item.label} (no access)`} aria-disabled="true" className="admin-snav-item cursor-not-allowed opacity-50">
                      <item.icon className="admin-snav-ico" /><span className="admin-fade">{item.label}</span>
                    </span>
                  );
                }
                return (
                  <div key={item.to}>
                    <Link to={item.to} title={item.label} data-active={active ? "true" : undefined} aria-current={active ? "page" : undefined} onClick={() => setMobile(false)} className="admin-snav-item">
                      <item.icon className="admin-snav-ico" /><span className="admin-fade">{item.label}</span>
                    </Link>
                    {item.to === "/admin/marketing" && active && !collapsed && (
                      <div className="ml-6 mt-1 space-y-0.5 border-l border-primary/20 pl-3">
                        {MKT_SUB.map((sub) => {
                          const on = sub.to === "/admin/marketing" ? path.replace(/\/$/, "") === sub.to : path.startsWith(sub.to);
                          return <Link key={sub.to} to={sub.to} onClick={() => setMobile(false)} className={`block rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-300 ${on ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>{sub.label}</Link>;
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="admin-side-foot relative" ref={menuRef}>
          {menuOpen && (
            <div className="admin-glass admin-profile-pop absolute bottom-full left-0 right-0 z-50 mb-2 overflow-hidden rounded-2xl border border-primary/20 py-1.5 shadow-xl">
              <Link to="/admin/profile" onClick={() => { setMenuOpen(false); setMobile(false); }} className="admin-pop-item"><UserRound className="size-[18px]" /> Profile</Link>
              <Link to="/admin/settings" onClick={() => { setMenuOpen(false); setMobile(false); }} className="admin-pop-item"><Settings className="size-[18px]" /> Settings</Link>
              <button onClick={signOut} className="admin-pop-item is-danger w-full"><LogOut className="size-[18px]" /> Log out</button>
            </div>
          )}
          <button onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-label="Account menu" title={displayName} className="admin-side-me">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="size-10 shrink-0 rounded-full object-cover ring-1 ring-primary/40" />
            ) : (
              <span className="grid size-10 shrink-0 place-items-center rounded-full admin-accent font-display text-base font-semibold text-primary-foreground">{displayName.charAt(0).toUpperCase()}</span>
            )}
            <span className="admin-fade min-w-0 flex-1 text-left">
              <span className="block truncate text-[15px] font-semibold text-foreground">{displayName}</span>
              <span className="block truncate text-[13px] text-muted-foreground">{isAdmin ? "Administrator" : "Team member"}</span>
            </span>
            <ChevronDown className={`admin-fade size-4 shrink-0 text-muted-foreground transition-transform duration-300 ${menuOpen ? "" : "rotate-180"}`} />
          </button>
        </div>
      </aside>
      {mobile && <button aria-label="Close menu" onClick={() => setMobile(false)} className="fixed inset-0 z-30 bg-foreground/30 lg:hidden"><X className="absolute right-4 top-4 size-6 text-primary-foreground" /></button>}
      <div className={`admin-main min-w-0 flex-1 ${collapsed ? "is-rail" : ""}`}>
        <header className="admin-topbar print:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <button onClick={() => setMobile(true)} className="admin-side-collapse lg:!hidden" style={{ display: "grid" }} aria-label="Open menu"><Menu className="size-5" /></button>
            <div className="min-w-0">
              <p className="admin-topbar-crumb truncate">{greeting}, {displayName.split(" ")[0]} <span className="mx-1 opacity-50">/</span> {currentLabel}</p>
              <p className="admin-topbar-title truncate">{currentLabel}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <TopSearch />
            <Link to="/admin/bookings" className="admin-topbar-icon hidden md:grid" aria-label={`Bookings calendar, ${today}`} title={today}><CalendarCheck className="size-[19px]" /></Link>
            <Notifications />
            <Link to="/admin/invoices" className="admin-topbar-cta hidden sm:inline-flex"><Plus className="size-[18px]" />New</Link>
          </div>
        </header>
        <main key={path} ref={mainRef} className="admin-page-enter px-6 py-8 sm:px-10 sm:py-10">
          
          
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function TopSearch() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const all = (GROUPS as unknown as { items: { to: string; label: string; icon: typeof Search }[] }[]).flatMap((g) => g.items);
  const hits = q.trim() ? all.filter((i) => i.label.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : [];
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); ref.current?.focus(); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  const go = (to: string) => { setQ(""); ref.current?.blur(); navigate({ to }); };
  return (
    <div className="admin-topsearch relative hidden lg:block">
      <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
      <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && hits[0]) go(hits[0].to); if (e.key === "Escape") setQ(""); }} placeholder="Search the portal..." aria-label="Search the portal" />
      <kbd>Ctrl K</kbd>
      {hits.length > 0 && <div className="admin-topsearch-menu">{hits.map((h) => { const I = h.icon; return <button key={h.to} type="button" onMouseDown={(e) => { e.preventDefault(); go(h.to); }}><I className="size-4 text-primary" />{h.label}</button>; })}</div>}
    </div>
  );
}
