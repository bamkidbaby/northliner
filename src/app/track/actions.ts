"use server";

import { allowRequest } from "@/lib/rate-limit";
import { supabaseAdmin } from "@/lib/supabase-admin";

export type TrackState = {
  error?: string;
  booking?: {
    reference: string;
    status: string;
    timeline: { status: string; at: string }[];
    pickup?: string;
    destination?: string;
    when?: string;
    driver?: string;
  };
};

export async function trackBooking(_: TrackState, form: FormData): Promise<TrackState> {
  // Accepts "nl 7k3q9x", "NL7K3Q9X" or just "7K3Q9X".
  const typed = String(form.get("reference") ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const code = typed.length > 6 ? typed.replace(/^NL/, "") : typed;
  const reference = code ? `NL-${code}` : "";
  const contact = String(form.get("contact") ?? "").trim();
  if (!reference || reference.length > 20) {
    return { error: "Enter your booking reference, such as NL-7K3Q9X." };
  }
  if (!contact || contact.length > 200) {
    return { error: "Enter the email or phone number you booked with." };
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
  // Details are read only after the reference and contact have matched.
  const db = supabaseAdmin();
  const { data: b } = await db
    .from("bookings")
    .select("id, pickup, destination, travel_date, travel_time")
    .eq("reference", data[0].reference)
    .single();
  const { data: trip } = b
    ? await db.from("assignments").select("drivers(full_name)").eq("booking_id", b.id).is("released_at", null).maybeSingle()
    : { data: null };
  const driver = [trip?.drivers].flat()[0] as { full_name: string } | undefined;

  return {
    booking: {
      ...data[0],
      pickup: b?.pickup,
      destination: b?.destination,
      when: b ? `${b.travel_date} at ${b.travel_time.slice(0, 5)}` : undefined,
      driver: driver?.full_name.split(" ")[0],
    },
  };
}
