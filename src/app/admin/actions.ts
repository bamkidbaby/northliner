"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { sendStatusEmail } from "@/lib/status-email";
import { redirect } from "next/navigation";
import { requireAdmin, STATUSES } from "@/lib/admin";
import { createSessionClient } from "@/lib/supabase-server";

export async function updateStatus(id: string, form: FormData) {
  const { supabase } = await requireAdmin();
  const status = String(form.get("status"));
  const page = `/admin/bookings/${encodeURIComponent(id)}`;

  if (!STATUSES.some((s) => s === status)) redirect(`${page}?result=failed`);

  const { data: before } = await supabase.from("bookings").select("status").eq("id", id).maybeSingle();

  const { data, error } = await supabase
    .from("bookings")
    .update({ status })
    .eq("id", id)
    .select("id");

  if (error || !data?.length) redirect(`${page}?result=failed`);

  // Free the driver and vehicle if the trip no longer needs them.
  if (["new", "contacted", "confirmed", "cancelled"].includes(status)) {
    const { error: release } = await supabase
      .from("assignments")
      .update({ released_at: new Date().toISOString() })
      .eq("booking_id", id)
      .is("released_at", null);
    if (release) console.error("Release failed:", release.message);
  }

  // Saving the same status again shouldn't send a second email.
  if (before?.status !== status) after(() => sendStatusEmail(id));

  revalidatePath("/admin");
  redirect(`${page}?result=saved`);
}

export async function assignTrip(id: string, form: FormData) {
  const { supabase } = await requireAdmin();
  const page = `/admin/bookings/${encodeURIComponent(id)}`;
  const driver = String(form.get("driver_id") ?? "");
  const hours = Number(form.get("hours"));

  const { data: booking } = await supabase
    .from("bookings")
    .select("travel_date, travel_time")
    .eq("id", id)
    .maybeSingle();
  if (!booking || !driver || !(hours >= 1 && hours <= 24)) {
    redirect(`${page}?result=assign_failed`);
  }

  // Lagos is UTC+1 all year.
  const start = new Date(`${booking.travel_date}T${booking.travel_time.slice(0, 5)}:00+01:00`);
  const { error } = await supabase.rpc("assign_driver", {
    p_booking_id: id,
    p_driver_id: driver,
    p_vehicle_id: String(form.get("vehicle_id") ?? "") || null,
    p_starts_at: start.toISOString(),
    p_ends_at: new Date(start.getTime() + hours * 36e5).toISOString(),
  });

  if (error) {
    console.error("assign_driver:", error.code, error.message);
    const result =
      error.code !== "23P01" ? "assign_failed"
      : error.message.includes("vehicle") ? "vehicle_busy"
      : "driver_busy";
    redirect(`${page}?result=${result}`);
  }

  after(() => sendStatusEmail(id));
  revalidatePath("/admin");
  redirect(`${page}?result=assigned`);
}
