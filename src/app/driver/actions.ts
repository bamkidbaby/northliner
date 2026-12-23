"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { sendStatusEmail } from "@/lib/status-email";
import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/supabase-server";

export async function setTripStatus(bookingId: string, status: string) {
  // driver_set_status() checks the driver, the assignment and the step.
  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("driver_set_status", {
    p_booking_id: bookingId,
    p_status: status,
  });
  if (error) {
    console.error("driver_set_status:", error.message);
    redirect("/driver?failed=1");
  }
  after(() => sendStatusEmail(bookingId));
  revalidatePath("/driver");
  redirect("/driver");
}
