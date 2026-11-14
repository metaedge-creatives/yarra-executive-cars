import { supabase } from "@/integrations/supabase/client";
import { canOpen } from "@/lib/access";

export async function portalAccess(path: string) {
  const { data: auth, error } = await supabase.auth.getUser();
  if (error || !auth.user) throw new Error("Sign in required.");
  const [{ data: owner }, { data: team }, { data: editor }] = await Promise.all([
    supabase.rpc("has_role", { _user_id: auth.user.id, _role: "admin" }),
    supabase.from("team_members").select("modules,active").eq("user_id", auth.user.id).maybeSingle(),
    supabase.from("editor_access").select("active").eq("user_id", auth.user.id).maybeSingle(),
  ]);
  const modules = team?.active ? [...team.modules] : [];
  if (editor?.active) modules.push("website");
  if (!owner && !team?.active && !editor?.active) throw new Error("This account does not have portal access.");
  if (!canOpen(path, !!owner, modules)) throw new Error("Your account does not have access to this page.");
  return { user: auth.user, isAdmin: !!owner, modules };
}