"use server";

import { after } from "next/server";
import { getContact, getFleet } from "@/lib/queries";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { allowSubmission } from "@/lib/rate-limit";

export type BookingState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
  whatsappUrl?: string;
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

// A rough box around Nigeria. It is a sanity check, not a border.
const BOUNDS = { latMin: 4, latMax: 14, lngMin: 2.6, lngMax: 14.8 };

type Point = { lat: number; lng: number; placeId: string | null };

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
  destination_lat?: number;
  destination_lng?: number;
  destination_place_id?: string;
};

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

  if (
    lat < BOUNDS.latMin ||
    lat > BOUNDS.latMax ||
    lng < BOUNDS.lngMin ||
    lng > BOUNDS.lngMax
  )
    return {
      point: null,
      error: "That pin is outside Nigeria. Move it or type the address.",
    };

  const placeId = read("place_id");
  return {
    point: {
      lat: Math.round(lat * 1e6) / 1e6,
      lng: Math.round(lng * 1e6) / 1e6,
      placeId: placeId && placeId.length <= 200 ? placeId : null,
    },
  };
}

function pickupColumns(
  point: Point | null,
): Pick<BookingInsert, "pickup_lat" | "pickup_lng" | "pickup_place_id"> {
  if (!point) return {};
  return {
    pickup_lat: point.lat,
    pickup_lng: point.lng,
    ...(point.placeId ? { pickup_place_id: point.placeId } : {}),
  };
}

function destinationColumns(
  point: Point | null,
): Pick<
  BookingInsert,
  "destination_lat" | "destination_lng" | "destination_place_id"
> {
  if (!point) return {};
  return {
    destination_lat: point.lat,
    destination_lng: point.lng,
    ...(point.placeId ? { destination_place_id: point.placeId } : {}),
  };
}

/** A link that opens the point in Google Maps. No API or key involved. */
function mapUrl(lat?: number, lng?: number) {
  if (typeof lat !== "number" || typeof lng !== "number") return undefined;
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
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

  const pickupPoint = readPoint(form, "pickup");
  const destinationPoint = readPoint(form, "destination");
  if (pickupPoint.error && !errors.pickup) errors.pickup = pickupPoint.error;
  if (destinationPoint.error && !errors.destination)
    errors.destination = destinationPoint.error;

  if (Object.keys(errors).length > 0) return { status: "error", errors };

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
    phone: read("phone"),
    email,
    notes: read("notes") || null,
    // Only present when the customer chose a point on the map or used
    // their current location.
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

  return { status: "success", whatsappUrl: await whatsappLink(booking) };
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

  // Coordinates are shown as map links instead of raw numbers.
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
