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

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function template(name: string, message: string, rows: [string, string][]) {
  return `<div style="max-width:560px;margin:auto;font-family:Arial,sans-serif;color:#111">
<div style="background:#000;color:#fff;padding:24px;letter-spacing:4px;font-weight:700">NORTHLINE</div>
<div style="padding:24px;border:1px solid #e4e4e7">
<p>Hello ${escape(name)},</p><h1 style="font-size:22px">${escape(message)}</h1>
${rows.map(([k, v]) => `<p style="margin:12px 0"><span style="color:#71717a">${k}</span><br>${escape(v)}</p>`).join("")}
</div></div>`;
}

/** Retries network errors, rate limits and server errors. */
async function send(apiKey: string, key: string, body: string) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": key,
        },
        body,
      });
      const detail = await response.text();
      // "Accepted" only means Resend took it. Delivery shows in the Resend dashboard.
      console.log(`Status email ${key} attempt ${attempt}: ${response.status} ${detail}`);
      if (response.ok || (response.status < 500 && response.status !== 429)) return;
    } catch (error) {
      console.error(`Status email ${key} attempt ${attempt} failed:`, error);
    }
    await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
  }
  console.error(`Status email ${key}: gave up after 3 attempts`);
}

/** Emails the customer. Failures are logged and never block the status change. */
export async function sendStatusEmail(bookingId: string) {
  try {
    const { data: b, error } = await supabaseAdmin()
      .from("bookings")
      .select("name, email, reference, status, travel_date, travel_time, pickup, destination, updated_at")
      .eq("id", bookingId)
      .single();
    if (error) throw new Error(error.message);

    const message = MESSAGES[b.status];
    const apiKey = process.env.RESEND_API_KEY;
    const from =
      process.env.BOOKINGS_FROM_EMAIL || "Northline <onboarding@resend.dev>";
    if (!message) return;
    if (!apiKey) {
      console.error("Status email skipped: set RESEND_API_KEY");
      return;
    }

    const rows: [string, string][] = [
      ["Reference", b.reference],
      ["When", `${b.travel_date} at ${b.travel_time.slice(0, 5)}`],
      ["From", b.pickup],
      ["To", b.destination],
    ];
    await send(
      apiKey,
      `status/${bookingId}/${b.status}/${Date.parse(b.updated_at)}`,
      JSON.stringify({
        from,
        to: [b.email],
        reply_to: process.env.BOOKINGS_NOTIFY_EMAIL,
        subject: `${message.split(".")[0]} (${b.reference})`,
        text: [`Hello ${b.name},`, "", message, "", ...rows.map(([k, v]) => `${k}: ${v}`)].join("\n"),
        html: template(b.name, message, rows),
      }),
    );
  } catch (error) {
    console.error("Status email failed:", error);
  }
}
