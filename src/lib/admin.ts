import { notFound, redirect } from "next/navigation";
import { getCurrentUser, getRole } from "@/lib/auth/roles";
import { createSessionClient } from "@/lib/supabase-server";

export const STATUSES = [
  "new", "contacted", "confirmed", "assigned", "en_route",
  "arrived", "in_progress", "completed", "cancelled",
] as const;

/** Call at the top of every admin page and action. */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if ((await getRole(user.id)) !== "admin") notFound();
  return { supabase: await createSessionClient(), user };
}
