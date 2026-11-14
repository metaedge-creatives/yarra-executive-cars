import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Bell, CheckCheck, CalendarCheck, Mail, ArrowUpRight, MessagesSquare } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fmtDate } from "./ui";

export function useNotifications() {
  return useQuery({ queryKey: ["admin", "admin_notifications"], refetchInterval: 15000,
    queryFn: async () => {
      const { data, error } = await supabase.from("admin_notifications").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function Notifications({ full = false }: { full?: boolean }) {
  const query = useNotifications();
  const qc = useQueryClient();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const seen = useRef<Set<string> | null>(null);
  const items = query.data ?? [];
  const unread = items.filter(n => !n.is_read);
  useEffect(() => {
    if (!query.data || full) return;
    if (seen.current) for (const item of query.data) {
      if (!seen.current.has(item.id) && !item.is_read) toast(item.title, { description: item.body });
    }
    seen.current = new Set(query.data.map(n => n.id));
  }, [query.data, full]);
  const mark = useMutation({ mutationFn: async (ids: string[]) => {
    if (!ids.length) return;
    const { error } = await supabase.from("admin_notifications").update({ is_read: true }).in("id", ids);
    if (error) throw error;
  }, onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "admin_notifications"] }), onError: () => toast.error("Could not update notifications. Please try again.") });
  const content = <>
    <div className="admin-notif-head flex items-center justify-between gap-3 p-5">
      <div><h2 className="font-semibold">Notifications</h2><p className="mt-1 text-sm opacity-85">{unread.length} unread updates</p></div>
      <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground" aria-label="Mark all notifications as read" title="Mark all as read" disabled={!unread.length || mark.isPending} onClick={() => mark.mutate(unread.map(n => n.id))}><CheckCheck className="size-5" /></Button>
    </div>
    <div className="flex gap-2 px-5 py-3">{[false, true].map(value => <Button key={String(value)} size="sm" variant={unreadOnly === value ? "secondary" : "ghost"} onClick={() => setUnreadOnly(value)}>{value ? "Unread" : "All updates"}</Button>)}</div>
    <div className={full ? "divide-y divide-border" : "admin-scroll max-h-96 space-y-2 overflow-y-auto px-3 pb-3"}>
      {query.isLoading ? <p className="p-8 text-center text-muted-foreground">Loading updates…</p> : query.isError ? <p role="alert" className="p-6 text-destructive">Notifications could not be loaded.</p> : !(unreadOnly ? unread : items).length ? <div className="px-6 py-12 text-center"><Bell className="mx-auto mb-4 size-7 text-primary"/><p className="font-medium">You're all caught up</p><p className="mt-2 text-sm text-muted-foreground">No {unreadOnly ? "unread " : ""}notifications.</p></div> : (unreadOnly ? unread : items).slice(0, full ? items.length : 8).map(item => <div key={item.id} className={`admin-notice flex gap-3 rounded-2xl p-4 ${item.is_read ? "admin-notice-read" : "admin-notice-unread"}`}>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl admin-accent text-primary-foreground">{item.type.includes("booking") ? <CalendarCheck className="size-4"/> : item.type.includes("chat") ? <MessagesSquare className="size-4"/> : <Mail className="size-4"/>}</span>
        <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><p className="font-medium">{item.title}</p>{!item.is_read && <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="Unread"/>}</div><p className="mt-1 break-words text-sm text-muted-foreground">{item.body}</p><p className="mt-2 text-xs text-muted-foreground">{fmtDate(item.created_at)}</p><div className="mt-2 flex gap-1">{item.link?.startsWith("/admin/bookings") && <Button asChild variant="ghost" size="sm"><Link to="/admin/bookings">View booking <ArrowUpRight className="size-3"/></Link></Button>}{item.link?.startsWith("/admin/messages") && <Button asChild variant="ghost" size="sm"><Link to="/admin/messages">View enquiry <ArrowUpRight className="size-3"/></Link></Button>}{item.link?.startsWith("/admin/chats") && <Button asChild variant="ghost" size="sm"><Link to="/admin/chats" search={{ id: item.ref_id ?? undefined }}>Open chat <ArrowUpRight className="size-3"/></Link></Button>}{!item.is_read && <Button size="sm" variant="ghost" disabled={mark.isPending} onClick={() => mark.mutate([item.id])}>Mark as read</Button>}</div></div>
      </div>)}
    </div>
    {!full && <div className="border-t border-primary/10 p-3"><Button asChild variant="ghost" className="w-full"><Link to="/admin/notifications">View all notifications <ArrowUpRight className="size-4"/></Link></Button></div>}
  </>;
  if (full) return <section className="admin-glass mx-auto max-w-4xl overflow-hidden">{content}</section>;
  return <Popover><PopoverTrigger asChild><Button variant="ghost" size="icon" className="admin-bell relative" aria-label={`Notifications, ${unread.length} unread`} title="Notifications"><Bell className="size-4"/>{!!unread.length && <span className="absolute -right-1 -top-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">{unread.length > 99 ? "99+" : unread.length}</span>}</Button></PopoverTrigger><PopoverContent align="end" sideOffset={12} className="admin-portal admin-notif-pop w-[min(420px,calc(100vw-24px))] overflow-hidden rounded-3xl border-primary/20 p-0">{content}</PopoverContent></Popover>;
}