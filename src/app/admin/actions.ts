"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, STATUSES } from "@/lib/admin";
import { createSessionClient } from "@/lib/supabase-server";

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
