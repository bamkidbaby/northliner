import "server-only";
import { supabaseAdmin } from "@/lib/supabase-admin";

const MESSAGES: Record<string, string> = {
  confirmed: "Your journey is confirmed.",
  assigned: "A driver has been assigned to your journey.",
  en_route: "Your driver is on the way to the pickup point.",
  arrived: "Your driver has arrived at the pickup point.",
  completed: "Your journey is complete. Thank you for travelling with Northline.",
  cancelled: "Your booking has been cancelled.",
};

/** Emails the customer. Failures are logged and never block the status change. */
export async function sendStatusEmail(bookingId: string) {
  try {
    const { data: b, error } = await supabaseAdmin()
      .from("bookings")
      .select("name, email, reference, status, travel_date, travel_time, pickup, destination")
      .eq("id", bookingId)
      .single();
    if (error) throw new Error(error.message);

    const message = MESSAGES[b.status];
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.BOOKINGS_FROM_EMAIL;
    if (!message) return;
    if (!apiKey || !from) {
      console.error("Status email skipped: set RESEND_API_KEY and BOOKINGS_FROM_EMAIL");
      return;
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [b.email],
        reply_to: process.env.BOOKINGS_NOTIFY_EMAIL,
        subject: `${message.split(".")[0]} (${b.reference})`,
        text: [
          `Hello ${b.name},`,
          "",
          message,
          "",
          `Reference: ${b.reference}`,
          `When: ${b.travel_date} at ${b.travel_time.slice(0, 5)}`,
          `From: ${b.pickup}`,
          `To: ${b.destination}`,
          "",
          "Northline",
        ].join("\n"),
      }),
    });
    if (!response.ok) console.error("Status email failed:", response.status, await response.text());
  } catch (error) {
    console.error("Status email failed:", error);
  }
}
