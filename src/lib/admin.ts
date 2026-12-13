import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/supabase-server";

export const STATUSES = ["new", "contacted", "confirmed", "cancelled"] as const;

/** Call at the top of every admin page and action. */
export async function requireAdmin() {
  const supabase = await createSessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!data) redirect("/admin/login");

  return { supabase, user };
}
