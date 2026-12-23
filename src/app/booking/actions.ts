"use server";

import { after } from "next/server";
import { getContact, getFleet } from "@/lib/queries";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { allowSubmission } from "@/lib/rate-limit";
import { inNigeria } from "@/lib/map-input";
import { getCurrentUser } from "@/lib/auth/roles";
import { normalisePhone } from "@/lib/phone";
import { createSessionClient } from "@/lib/supabase-server";

export type BookingState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
  whatsappUrl?: string;
  reference?: string;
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

const missing: Record<string, string> = {
  type: "Choose a journey type.",
  vehicle: "Choose a vehicle, or let us recommend one.",
  pickup: "Enter where we should pick you up.",
  destination: "Enter where you’re going.",
  date: "Choose your travel date.",
  time: "Choose your pickup time.",
  passengers: "Choose the number of passengers.",
  name: "Enter your full name.",
  phone: "Enter your phone number so we can confirm the journey.",
  email: "Enter your email address.",
};

type Point = {
  lat: number;
  lng: number;
  placeId: string | null;
  fullAddress: string | null;
};

type BookingInsert = {
  journey_type: string;
  vehicle: string;
  pickup: string;
  destination: string;
  travel_date: string;
  travel_time: string;
  passengers: number;
  name: string;
  phone: string;
  email: string;
  notes: string | null;
  pickup_lat?: number;
  pickup_lng?: number;
  pickup_place_id?: string;
  pickup_full_address?: string;
  destination_lat?: number;
  destination_lng?: number;
  destination_place_id?: string;
  destination_full_address?: string;
};

// The optional map details, kept apart so they can be dropped if needed.
const LOCATION_KEYS = [
  "pickup_lat",
  "pickup_lng",
  "pickup_place_id",
  "pickup_full_address",
  "destination_lat",
  "destination_lng",
  "destination_place_id",
  "destination_full_address",
] as const;

/**
 * Reads the optional map point for "pickup" or "destination".
 * No point (or an unusable one) is fine: the typed address still works.
 * A point outside Nigeria is reported so the customer can fix it.
 */
function readPoint(
  form: FormData,
  prefix: "pickup" | "destination",
): { point: Point | null; error?: string } {
  const read = (suffix: string) =>
    String(form.get(`${prefix}_${suffix}`) ?? "").trim();
  const latText = read("lat");
  const lngText = read("lng");
  if (!latText || !lngText) return { point: null };

  const lat = Number(latText);
  const lng = Number(lngText);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return { point: null };

  if (!inNigeria(lat, lng))
    return {
      point: null,
      error: "That pin is outside Nigeria. Move it or type the address.",
    };

  const placeId = read("place_id");
  const fullAddress = read("full_address");
  return {
    point: {
      lat: Math.round(lat * 1e6) / 1e6,
      lng: Math.round(lng * 1e6) / 1e6,
      placeId: placeId && placeId.length <= 200 ? placeId : null,
      fullAddress:
        fullAddress && fullAddress.length <= 500 ? fullAddress : null,
    },
  };
}

function pickupColumns(
  point: Point | null,
): Pick<
  BookingInsert,
  "pickup_lat" | "pickup_lng" | "pickup_place_id" | "pickup_full_address"
> {
  if (!point) return {};
  return {
    pickup_lat: point.lat,
    pickup_lng: point.lng,
    ...(point.placeId ? { pickup_place_id: point.placeId } : {}),
    ...(point.fullAddress ? { pickup_full_address: point.fullAddress } : {}),
  };
}

function destinationColumns(
  point: Point | null,
): Pick<
  BookingInsert,
  | "destination_lat"
  | "destination_lng"
  | "destination_place_id"
  | "destination_full_address"
> {
  if (!point) return {};
  return {
    destination_lat: point.lat,
    destination_lng: point.lng,
    ...(point.placeId ? { destination_place_id: point.placeId } : {}),
    ...(point.fullAddress
      ? { destination_full_address: point.fullAddress }
      : {}),
  };
}

const hasLocation = (booking: BookingInsert) =>
  LOCATION_KEYS.some((key) => booking[key] !== undefined);

function withoutLocation(booking: BookingInsert): BookingInsert {
  const copy = { ...booking };
  for (const key of LOCATION_KEYS) delete copy[key];
  return copy;
}

/** A link that opens the point in Google Maps. No API or key involved. */
function mapUrl(lat?: number, lng?: number) {
  if (typeof lat !== "number" || typeof lng !== "number") return undefined;
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

/** The signed-in user's own details, used to prefill the booking form. */
export async function getContactDetails() {
  const user = await getCurrentUser();
  if (!user) return null;
  const supabase = await createSessionClient();
  const { data } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", user.id)
    .maybeSingle();
  return {
    name: String(data?.full_name ?? ""),
    email: user.email ?? "",
    phone: normalisePhone(String(data?.phone ?? "")) ?? "",
  };
}

export async function createBooking(
  _previous: BookingState,
  form: FormData,
): Promise<BookingState> {
  const read = (key: string) => String(form.get(key) ?? "").trim();
  const errors: Record<string, string> = {};

  // Honeypot: people never see this field, so only bots fill it.
  if (read("company_url")) return { status: "success" };

  for (const key of required) {
    if (!read(key)) errors[key] = missing[key];
  }
  for (const key of [...required, "notes"]) {
    const max = key === "notes" ? 2000 : 200;
    if (read(key).length > max)
      errors[key] = `Keep this under ${max} characters.`;
  }

  const email = read("email");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter a valid email address, such as name@example.com.";

  const phone = normalisePhone(read("phone"));
  if (read("phone") && !phone) errors.phone = "Enter a valid phone number.";

  const date = read("date");
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
  }).format(new Date());
  if (date) {
    const parsed = new Date(`${date}T00:00:00Z`);
    const real =
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === date;
    if (!real) errors.date = "That date doesn’t exist. Choose it from the calendar.";
    else if (date < today) errors.date = "Choose today or a later date.";
  }

  if (read("time") && !/^([01]\d|2[0-3]):[0-5]\d$/.test(read("time")))
    errors.time = "Enter the time as hours and minutes, such as 14:30.";

  const passengers = Number(read("passengers"));
  if (!Number.isInteger(passengers) || passengers < 1 || passengers > 14)
    errors.passengers = "Choose 1 to 14 passengers.";

  const pickupPoint = readPoint(form, "pickup");
  const destinationPoint = readPoint(form, "destination");
  if (pickupPoint.error && !errors.pickup) errors.pickup = pickupPoint.error;
  if (destinationPoint.error && !errors.destination)
    errors.destination = destinationPoint.error;

  if (Object.keys(errors).length > 0) {
    return { status: "error", errors, message: "Please check the highlighted fields." };
  }

  // The browser limits this too, but requests can be edited.
  try {
    const selected = (await getFleet()).find((v) => v.name === read("vehicle"));
    if (selected && passengers > selected.passengers) {
      return {
        status: "error",
        errors: {
          passengers: `This vehicle seats up to ${selected.passengers}.`,
        },
      };
    }
  } catch (error) {
    console.error("Capacity check skipped:", error);
  }

  const booking: BookingInsert = {
    journey_type: read("type"),
    vehicle: read("vehicle"),
    pickup: read("pickup"),
    destination: read("destination"),
    travel_date: date,
    travel_time: read("time"),
    passengers,
    name: read("name"),
    phone: phone ?? "",
    email,
    notes: read("notes") || null,
    // Only present when the customer chose a point on the map, used their
    // current location, picked a suggestion or pasted a Google Maps link.
    ...pickupColumns(pickupPoint.point),
    ...destinationColumns(destinationPoint.point),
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

  let reference: string | undefined;
  try {
    const db = supabaseAdmin();
    let { data, error } = await db.from("bookings").insert(booking).select("reference").single();

    // A request should never be lost because the optional map details
    // couldn't be saved (for example a migration that hasn't been run yet).
    // Save the booking without them; the team email still carries the map link.
    if (error && hasLocation(booking)) {
      console.error(
        "Booking insert with location details failed, retrying without them:",
        error.message,
      );
      ({ data, error } = await db.from("bookings").insert(withoutLocation(booking)).select("reference").single());
    }

    if (error) {
      console.error("Booking insert failed:", error.message);
      return failed;
    }
    reference = data?.reference;
  } catch (error) {
    console.error("Booking insert failed:", error);
    return failed;
  }

  // Runs after the response. The booking is already saved if this fails.
  after(() => notifyTeam(booking));

  return { status: "success", reference, whatsappUrl: await whatsappLink(booking) };
}

async function whatsappLink(booking: BookingInsert) {
  try {
    const contact = await getContact();
    const number = contact.phoneHref.replace(/\D/g, "");
    const pickupPin = mapUrl(booking.pickup_lat, booking.pickup_lng);
    const destinationPin = mapUrl(
      booking.destination_lat,
      booking.destination_lng,
    );
    const text = [
      `Hello Northline, this is ${booking.name}. I just sent a booking request.`,
      `Journey: ${booking.journey_type}`,
      `From: ${booking.pickup}`,
      ...(pickupPin ? [`Pickup pin: ${pickupPin}`] : []),
      `To: ${booking.destination}`,
      ...(destinationPin ? [`Destination pin: ${destinationPin}`] : []),
      `When: ${booking.travel_date} at ${booking.travel_time}`,
      `Passengers: ${booking.passengers}`,
      `Vehicle: ${booking.vehicle}`,
    ].join("\n");
    return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
  } catch (error) {
    // The booking is saved, so just leave out the button.
    console.error("WhatsApp link failed:", error);
    return undefined;
  }
}

async function notifyTeam(booking: BookingInsert) {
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

  // Raw coordinates and place ids are shown as map links instead. The full
  // addresses stay in the email, since this goes to the team, not the customer.
  const hidden = new Set([
    "pickup_lat",
    "pickup_lng",
    "pickup_place_id",
    "destination_lat",
    "destination_lng",
    "destination_place_id",
  ]);
  const lines = Object.entries(booking)
    .filter(([key]) => !hidden.has(key))
    .map(([key, value]) => `${key.replace(/_/g, " ")}: ${value ?? "-"}`);
  const pickupPin = mapUrl(booking.pickup_lat, booking.pickup_lng);
  const destinationPin = mapUrl(
    booking.destination_lat,
    booking.destination_lng,
  );
  if (pickupPin) lines.push(`pickup map: ${pickupPin}`);
  if (destinationPin) lines.push(`destination map: ${destinationPin}`);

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
        text: lines.join("\n"),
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
