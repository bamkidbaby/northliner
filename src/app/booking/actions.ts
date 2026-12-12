"use server";

import { after } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { allowSubmission } from "@/lib/rate-limit";

export type BookingState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
};

const required = [
  "type",
  "vehicle",
  "pickup",
  "destination",
  "date",
  "time",
  "passengers",
  "name",
  "phone",
  "email",
];

export async function createBooking(
  _previous: BookingState,
  form: FormData,
): Promise<BookingState> {
  const read = (key: string) => String(form.get(key) ?? "").trim();
  const errors: Record<string, string> = {};

  // Honeypot: people never see this field, so only bots fill it.
  if (read("company_url")) return { status: "success" };

  for (const key of required) {
    if (!read(key)) errors[key] = "This field is required.";
  }
  for (const key of [...required, "notes"]) {
    const max = key === "notes" ? 2000 : 200;
    if (read(key).length > max)
      errors[key] = `Keep this under ${max} characters.`;
  }

  const email = read("email");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter a valid email address.";

  const date = read("date");
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
  }).format(new Date());
  if (date) {
    const parsed = new Date(`${date}T00:00:00Z`);
    const real =
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === date;
    if (!real) errors.date = "Enter a valid date.";
    else if (date < today) errors.date = "Choose today or a later date.";
  }

  if (read("time") && !/^([01]\d|2[0-3]):[0-5]\d$/.test(read("time")))
    errors.time = "Enter a valid time.";

  const passengers = Number(read("passengers"));
  if (!Number.isInteger(passengers) || passengers < 1 || passengers > 14)
    errors.passengers = "Choose 1 to 14 passengers.";

  if (Object.keys(errors).length > 0) return { status: "error", errors };

  const booking = {
    journey_type: read("type"),
    vehicle: read("vehicle"),
    pickup: read("pickup"),
    destination: read("destination"),
    travel_date: date,
    travel_time: read("time"),
    passengers,
    name: read("name"),
    phone: read("phone"),
    email,
    notes: read("notes") || null,
  };

  const failed: BookingState = {
    status: "error",
    message: "We couldn’t send your request. Please try again.",
  };

  if (!(await allowSubmission("booking"))) {
    return {
      status: "error",
      message: "Too many requests. Please wait 10 minutes or call us.",
    };
  }

  try {
    const { error } = await supabaseAdmin().from("bookings").insert(booking);
    if (error) {
      console.error("Booking insert failed:", error.message);
      return failed;
    }
  } catch (error) {
    console.error("Booking insert failed:", error);
    return failed;
  }

  // Runs after the response. The booking is already saved if this fails.
  after(() => notifyTeam(booking));

  return { status: "success" };
}

async function notifyTeam(booking: Record<string, string | number | null>) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.BOOKINGS_NOTIFY_EMAIL;
  const from =
    process.env.BOOKINGS_FROM_EMAIL ?? "Northline <onboarding@resend.dev>";

  if (!apiKey || !to) {
    console.error(
      "Booking email skipped: set RESEND_API_KEY and BOOKINGS_NOTIFY_EMAIL",
    );
    return;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: booking.email,
        subject: `New booking request: ${booking.travel_date} ${booking.travel_time}`,
        text: Object.entries(booking)
          .map(([key, value]) => `${key.replace("_", " ")}: ${value ?? "-"}`)
          .join("\n"),
      }),
    });
    if (!response.ok)
      console.error(
        "Booking email failed:",
        response.status,
        await response.text(),
      );
  } catch (error) {
    console.error("Booking email failed:", error);
  }
}
