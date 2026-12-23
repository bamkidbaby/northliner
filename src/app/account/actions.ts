"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/roles";
import { normalisePhone } from "@/lib/phone";
import { createSessionClient } from "@/lib/supabase-server";

export type ProfileState = { error?: string; message?: string };

export async function updateProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Your session has ended. Sign in again." };
  const full_name = String(form.get("full_name") ?? "").trim();
  const phone = normalisePhone(String(form.get("phone") ?? ""));
  if (!full_name || full_name.length > 200) return { error: "Enter your full name." };
  if (!phone) return { error: "Enter a valid phone number." };

  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({ full_name, phone })
    .eq("id", user.id)
    .select("id");
  if (error || !data?.length) return { error: "Your details weren’t saved. Try again." };
  revalidatePath("/account");
  return { message: "Details saved." };
}
