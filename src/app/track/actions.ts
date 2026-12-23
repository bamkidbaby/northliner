"use server";

import { allowRequest } from "@/lib/rate-limit";
import { supabaseAdmin } from "@/lib/supabase-admin";

export type TrackState = {
  error?: string;
  booking?: { reference: string; status: string; timeline: { status: string; at: string }[] };
};

export async function trackBooking(_: TrackState, form: FormData): Promise<TrackState> {
  const reference = String(form.get("reference") ?? "").trim();
  const contact = String(form.get("contact") ?? "").trim();
  if (!reference || !contact || reference.length > 20 || contact.length > 200) {
    return { error: "Enter your booking reference and the email or phone number you booked with." };
  }
  if (!(await allowRequest({ scope: "track", limit: 10, windowSeconds: 600 }))) {
    return { error: "Too many attempts. Please wait 10 minutes." };
  }
  const { data, error } = await supabaseAdmin().rpc("track_booking", {
    p_reference: reference,
    p_contact: contact,
  });
  if (error) {
    console.error("track_booking:", error.message);
    return { error: "We couldn’t look that up. Please try again." };
  }
  // One message for a wrong reference or a wrong contact.
  if (!data?.[0]) return { error: "No booking matches those details. Check them and try again." };
  return { booking: data[0] };
}
