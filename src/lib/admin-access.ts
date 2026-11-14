import { supabase } from "@/integrations/supabase/client";
import { canOpen } from "@/lib/access";

type Access = { user: { id: string; email?: string }; isAdmin: boolean; modules: string[] };
let cached: { id: string; at: number; value: Access } | null = null;
const TTL = 5 * 60_000;

export async function portalAccess(path: string) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) { cached = null; throw new Error("Sign in required."); }
  if (cached && cached.id === session.user.id && Date.now() - cached.at < TTL) {
    if (!canOpen(path, cached.value.isAdmin, cached.value.modules)) throw new Error("Your account does not have access to this page.");
    return cached.value;
  }
  const auth = { user: session.user };
  const [{ data: owner }, { data: team }, { data: editor }] = await Promise.all([
    supabase.rpc("has_role", { _user_id: auth.user.id, _role: "admin" }),
    supabase.from("team_members").select("modules,active").eq("user_id", auth.user.id).maybeSingle(),
    supabase.from("editor_access").select("active").eq("user_id", auth.user.id).maybeSingle(),
  ]);
  const modules = team?.active ? [...team.modules] : [];
  if (editor?.active) modules.push("website");
  if (!owner && !team?.active && !editor?.active) throw new Error("This account does not have portal access.");
  if (!canOpen(path, !!owner, modules)) throw new Error("Your account does not have access to this page.");
  const value: Access = { user: auth.user, isAdmin: !!owner, modules };
  cached = { id: auth.user.id, at: Date.now(), value };
  return value;
}
export function clearPortalAccess() { cached = null; }
