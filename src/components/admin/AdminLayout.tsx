import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { LayoutDashboard, CalendarCheck, Contact, Kanban, Users, CarFront, FileText, Receipt, Mail, Megaphone, Globe, Settings, ShieldCheck, UserRound, MessageSquare, Calculator, CreditCard, BarChart3, Bell, LogOut, Menu, X, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppDialogHost } from "@/components/ui/app-dialog";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { canOpen } from "@/lib/access";
import { Route as AdminRoute } from "@/routes/_authenticated/admin";

const links = [
  ["/admin","Dashboard",LayoutDashboard],["/admin/leads","Leads",Contact],["/admin/pipeline","Pipeline",Kanban],["/admin/bookings","Bookings",CalendarCheck],["/admin/customers","Customers",Users],["/admin/fleet","Chauffeurs & Fleet",CarFront],["/admin/messages","Form submissions",Mail],["/admin/chats","Live chat",MessageSquare],["/admin/invoices","Quotes & Invoices",FileText],["/admin/receipts","Payments & Receipts",Receipt],["/admin/payments","Online payments",CreditCard],["/admin/fares","Fare settings",Calculator],["/admin/email-center","Email center",Mail],["/admin/marketing","Email marketing",Megaphone],["/admin/reports","Reports",BarChart3],["/admin/traffic","Website traffic",BarChart3],["/admin/website","Website editor",Globe],["/admin/settings","Settings",Settings],["/admin/team","Team & access",ShieldCheck],["/admin/notifications","Notifications",Bell],["/admin/profile","Profile",UserRound],
] as const;
export function AdminLayout() {
  const [open,setOpen]=useState(false); const path=useRouterState({select:s=>s.location.pathname}); const navigate=useNavigate(); const qc=useQueryClient();
  const { isAdmin, modules } = AdminRoute.useRouteContext();
  async function logout(){await qc.cancelQueries();qc.clear();await supabase.auth.signOut();await navigate({to:"/auth",replace:true});}
  return <div className="admin-portal min-h-screen bg-background text-foreground">
    <Toaster /><AppDialogHost />
    {open && <Button variant="ghost" onClick={()=>setOpen(false)} aria-label="Close navigation" className="fixed inset-0 z-30 h-full w-full bg-foreground/30 lg:hidden" />}
    <aside className={`admin-sidebar fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-card transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
      <Link to="/admin" className="flex items-center gap-3 border-b border-border px-5 py-7 text-primary"><img src="/favicon.svg" alt="" className="size-10" /><span className="font-semibold">YARRA<span className="block text-xs font-normal text-muted-foreground">Executive Cars · Admin</span></span></Link>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">{links.filter(([to])=>canOpen(to,isAdmin,modules)).map(([to,label,Icon])=><Link key={to} to={to} onClick={()=>setOpen(false)} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${path.replace(/\/$/,"")===to ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-primary"}`}><Icon className="size-4 shrink-0" />{label}</Link>)}</nav>
      <div className="border-t border-border p-3"><Button asChild variant="ghost" className="w-full justify-start"><Link to="/"><ExternalLink className="size-4" />View website</Link></Button><Button variant="ghost" onClick={logout} className="w-full justify-start"><LogOut className="size-4" />Sign out</Button></div>
    </aside>
    <div className="min-w-0 lg:ml-64"><header className="sticky top-0 z-20 flex min-h-16 items-center justify-between border-b border-border bg-card px-5"><Button variant="ghost" size="icon" aria-label="Open navigation" className="lg:hidden" onClick={()=>setOpen(!open)}>{open ? <X /> : <Menu />}</Button><span className="text-sm font-medium">Yarra Executive Cars</span><Button asChild variant="ghost" size="icon"><Link to="/admin/profile" aria-label="Your profile"><UserRound /></Link></Button></header><main className="min-w-0 p-5 lg:p-8">
      {path.startsWith("/admin/marketing") && <nav aria-label="Marketing views" className="mb-6 flex flex-wrap gap-2">{[["/admin/marketing","Campaigns"],["/admin/marketing/audience","Audience"],["/admin/marketing/templates","Templates"],["/admin/marketing/integrations","Integrations"]].map(([to,label])=><Button key={to} asChild variant="outline"><Link to={to as "/admin/marketing"}>{label}</Link></Button>)}</nav>}
      {path.startsWith("/admin/email-center") && <nav aria-label="Email center views" className="mb-6 flex flex-wrap gap-2"><Button asChild variant="outline"><Link to="/admin/email-center">Delivery log</Link></Button><Button asChild variant="outline"><Link to="/admin/email-center/templates">Templates</Link></Button><Button asChild variant="outline"><Link to="/admin/email-center/settings">Sender settings</Link></Button></nav>}
      {path.startsWith("/admin/website") && <nav aria-label="Website editor views" className="mb-6 flex flex-wrap gap-2"><Button asChild variant="outline"><Link to="/admin/website">Pages</Link></Button><Button asChild variant="outline"><Link to="/admin/website/blogs">Blogs</Link></Button><Button asChild variant="outline"><Link to="/admin/website/media">Media</Link></Button></nav>}
      <Outlet /></main></div>
  </div>;
}