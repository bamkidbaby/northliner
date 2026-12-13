"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, STATUSES } from "@/lib/admin";
import { createSessionClient } from "@/lib/supabase-server";

export type LoginState = { error?: string };

export async function signIn(
  _previous: LoginState,
  form: FormData,
): Promise<LoginState> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") ?? "").trim(),
    password: String(form.get("password") ?? ""),
  });
  if (error) return { error: "Sign-in failed. Check your email and password." };

  const { data: admin } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (!admin) {
    await supabase.auth.signOut();
    return { error: "This account doesn’t have admin access." };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function updateStatus(id: string, form: FormData) {
  const { supabase } = await requireAdmin();
  const status = String(form.get("status"));
  const page = `/admin/bookings/${encodeURIComponent(id)}`;

  if (!STATUSES.some((s) => s === status)) redirect(`${page}?result=failed`);

  const { data, error } = await supabase
    .from("bookings")
    .update({ status })
    .eq("id", id)
    .select("id");

  if (error || !data?.length) redirect(`${page}?result=failed`);

  revalidatePath("/admin");
  redirect(`${page}?result=saved`);
}
