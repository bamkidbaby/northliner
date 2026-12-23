"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { normalisePhone } from "@/lib/phone";
import { supabaseAdmin } from "@/lib/supabase-admin";

export type DriverState = { error?: string; message?: string };

export async function addDriver(_: DriverState, form: FormData): Promise<DriverState> {
  const { supabase } = await requireAdmin();
  const full_name = String(form.get("full_name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const phone = normalisePhone(String(form.get("phone") ?? ""));
  if (!full_name || full_name.length > 200) return { error: "Enter the driver’s full name." };
  if (!email) return { error: "Enter the driver’s email address." };
  if (!phone) return { error: "Enter a valid phone number." };
  if (password.length < 8) return { error: "Use a temporary password of at least 8 characters." };

  const auth = supabaseAdmin().auth.admin;
  const { data: created, error } = await auth.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name, phone },
  });
  if (error) {
    console.error("Create driver login:", error.code);
    return {
      error: error.code === "email_exists"
        ? "That email already has an account. Use a different one."
        : "The login couldn’t be created. Try again.",
    };
  }

  const { data: driver, error: insertError } = await supabase
    .from("drivers")
    .insert({ full_name, phone })
    .select("id")
    .single();
  const linkError = driver
    ? (await supabase.rpc("link_driver_user", { p_driver_id: driver.id, p_user_id: created.user.id })).error
    : insertError;

  if (linkError) {
    // Undo, so the same email can be tried again.
    console.error("Add driver:", linkError.message);
    if (driver) await supabase.from("drivers").delete().eq("id", driver.id);
    await auth.deleteUser(created.user.id);
    return { error: "The driver wasn’t added. Try again." };
  }

  revalidatePath("/admin/drivers");
  return { message: `${full_name} can now sign in with ${email}.` };
}

export async function setDriverActive(id: string, active: boolean) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("drivers").update({ active }).eq("id", id);
  if (error) throw new Error("The driver wasn’t updated.");
  revalidatePath("/admin/drivers");
}
