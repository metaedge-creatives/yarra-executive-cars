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
  const list = (unreadOnly ? unread : items).slice(0, full ? items.length : 12);
  const tone = (t: string) => t.includes("booking") ? "is-booking" : t.includes("chat") ? "is-chat" : t.includes("pay") ? "is-pay" : "is-form";
  const content = <>
    <div className="flex items-center justify-between gap-3 px-6 pb-3 pt-5">
      <h2 className="text-[17px] font-semibold">Notifications</h2>
      <button type="button" className="text-sm font-semibold text-primary disabled:opacity-40" disabled={!unread.length || mark.isPending} onClick={() => mark.mutate(unread.map(n => n.id))}>Mark all read</button>
    </div>
    {full && <div className="flex gap-2 px-5 pb-3">{[false, true].map(value => <Button key={String(value)} size="sm" variant={unreadOnly === value ? "secondary" : "ghost"} onClick={() => setUnreadOnly(value)}>{value ? "Unread" : "All updates"}</Button>)}</div>}
    <div className={full ? "space-y-1 px-3 pb-3" : "admin-scroll max-h-[440px] space-y-1 overflow-y-auto px-3 pb-3"}>
      {query.isLoading ? <p className="p-8 text-center text-muted-foreground">Loading updates…</p> : query.isError ? <p role="alert" className="p-6 text-destructive">Notifications could not be loaded.</p> : !list.length ? <div className="px-6 py-12 text-center"><Bell className="mx-auto mb-4 size-7 text-primary"/><p className="font-medium">You're all caught up</p><p className="mt-2 text-sm text-muted-foreground">No {unreadOnly ? "unread " : ""}notifications.</p></div> : list.map(item => {
        const to = item.link?.split("?")[0] || "/admin/notifications";
        const icon = item.type.includes("booking") ? <CalendarCheck className="size-[18px]"/> : item.type.includes("chat") ? <MessagesSquare className="size-[18px]"/> : <Mail className="size-[18px]"/>;
        return <Link key={item.id} to={to} search={to === "/admin/chats" && item.ref_id ? { id: item.ref_id } as never : undefined as never} onClick={() => { if (!item.is_read) mark.mutate([item.id]); }} className="admin-notice-row">
          <span className={`admin-notice-icon ${tone(item.type)}`}>{icon}</span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2"><span className="truncate font-semibold text-foreground">{item.title}</span>{!item.is_read && <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="Unread"/>}</span>
            {item.body && <span className="mt-1 block break-words text-[14.5px] leading-snug text-muted-foreground">{item.body}</span>}
            <span className="mt-1.5 block text-[13.5px] text-muted-foreground/80">{ago(item.created_at)}</span>
          </span>
        </Link>;
      })}
    </div>
    {!full && <div className="border-t border-primary/10 p-2"><Link to="/admin/notifications" className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-medium text-muted-foreground hover:bg-primary/5 hover:text-primary">View all notifications <ArrowUpRight className="size-4"/></Link></div>}
  </>;
  if (full) return <section className="admin-glass mx-auto max-w-4xl overflow-hidden">{content}</section>;
  return <Popover><PopoverTrigger asChild><button type="button" className="admin-topbar-icon relative" aria-label={`Notifications, ${unread.length} unread`} title="Notifications"><Bell className="size-[19px]"/>{!!unread.length && <span className="admin-bell-count">{unread.length > 99 ? "99+" : unread.length}</span>}</button></PopoverTrigger><PopoverContent align="end" sideOffset={12} className="admin-portal admin-notif-pop w-[min(440px,calc(100vw-24px))] overflow-hidden rounded-[26px] p-0">{content}</PopoverContent></Popover>;
}
function ago(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "Just now"; if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60); if (h < 24) return `${h} h ago`;
  if (h < 48) return "Yesterday, " + new Date(iso).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" });
  return fmtDate(iso);
}
