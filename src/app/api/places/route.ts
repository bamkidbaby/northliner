import { NextResponse, type NextRequest } from "next/server";
import { allowRequest } from "@/lib/rate-limit";

/**
 * Address search (?q=...) and reverse geocoding (?lat=...&lng=...).
 *
 * - Search needs GEOAPIFY_API_KEY (server only). Without it the route answers
 *   503 and the form quietly falls back to plain typing.
 * - Reverse geocoding (turning a position into an address) uses Geoapify when
 *   the key is set, and OpenStreetMap's public Nominatim service when it isn't
 *   or when Geoapify fails. So "Use my current location" works with no key.
 *
 * Responds with { results: [{ label, lat, lng, placeId }] }.
 */

// A rough box around Nigeria. It is a sanity check, not a border.
const BOUNDS = { latMin: 4, latMax: 14, lngMin: 2.6, lngMax: 14.8 };
const LAGOS = { lat: 6.5244, lng: 3.3792 };

// Nominatim's usage policy asks for an identifying User-Agent. Optionally add
// a contact (your site URL or an email) with NOMINATIM_CONTACT.
const USER_AGENT = `NorthlineWebsite/1.0${
  process.env.NOMINATIM_CONTACT ? ` (${process.env.NOMINATIM_CONTACT})` : ""
}`;

const inNigeria = (lat: number, lng: number) =>
  lat >= BOUNDS.latMin &&
  lat <= BOUNDS.latMax &&
  lng >= BOUNDS.lngMin &&
  lng <= BOUNDS.lngMax;

type Result = {
  label: string;
  lat: number;
  lng: number;
  placeId: string | null;
};

type Feature = {
  properties?: {
    formatted?: string;
    lat?: number;
    lon?: number;
    place_id?: string;
  };
};

const empty = (status: number) =>
  NextResponse.json({ results: [] }, { status });

const ok = (results: Result[]) =>
  NextResponse.json(
    { results },
    { headers: { "Cache-Control": "private, max-age=300" } },
  );

/** Returns null if the lookup itself failed (as opposed to finding nothing). */
async function fetchGeoapify(url: URL): Promise<Result[] | null> {
  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) {
      console.error("Geoapify lookup failed with status", response.status);
      return null;
    }
    const data = (await response.json()) as { features?: Feature[] };
    return (data.features ?? []).flatMap((feature) => {
      const p = feature.properties;
      if (
        !p?.formatted ||
        typeof p.lat !== "number" ||
        typeof p.lon !== "number" ||
        !inNigeria(p.lat, p.lon)
      )
        return [];
      return [
        {
          label: p.formatted,
          lat: p.lat,
          lng: p.lon,
          placeId: p.place_id ?? null,
        },
      ];
    });
  } catch (error) {
    // Don't log the request URL: it contains the key.
    console.error(
      "Geoapify lookup failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return null;
  }
}

async function fetchNominatim(
  lat: number,
  lng: number,
): Promise<Result[] | null> {
  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("lat", String(lat));
  url.searchParams.set("lon", String(lng));
  url.searchParams.set("zoom", "18");
  url.searchParams.set("accept-language", "en");
  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
      headers: { "User-Agent": USER_AGENT },
    });
    if (!response.ok) {
      console.error("Nominatim lookup failed with status", response.status);
      return null;
    }
    const data = (await response.json()) as {
      place_id?: number;
      display_name?: string;
    };
    if (!data.display_name) return [];
    return [
      {
        label: data.display_name,
        lat,
        lng,
        placeId: data.place_id ? `osm-${data.place_id}` : null,
      },
    ];
  } catch (error) {
    console.error(
      "Nominatim lookup failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return null;
  }
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.GEOAPIFY_API_KEY ?? "";
  const params = request.nextUrl.searchParams;
  const q = params.get("q")?.trim() ?? "";
  const latText = params.get("lat");
  const lngText = params.get("lng");

  // Work out what is being asked before spending any rate-limit budget.
  let search: URL | null = null;
  let point: { lat: number; lng: number } | null = null;

  if (q) {
    if (q.length < 3 || q.length > 120) return empty(400);
    // Search needs Geoapify. Nominatim's policy forbids search-as-you-type.
    if (!apiKey) return empty(503);
    search = new URL("https://api.geoapify.com/v1/geocode/autocomplete");
    search.searchParams.set("text", q);
    search.searchParams.set("filter", "countrycode:ng");
    search.searchParams.set("bias", `proximity:${LAGOS.lng},${LAGOS.lat}`);
    search.searchParams.set("limit", "5");
    search.searchParams.set("lang", "en");
    search.searchParams.set("apiKey", apiKey);
  } else if (latText !== null && lngText !== null) {
    const lat = Number(latText);
    const lng = Number(lngText);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || !inNigeria(lat, lng))
      return empty(400);
    point = { lat, lng };
  } else {
    return empty(400);
  }

  // Per visitor first, then one shared daily cap so a burst of traffic can't
  // use up the whole free allowance. Adjust to your plans.
  if (
    !(await allowRequest({ scope: "geocode", limit: 60, windowSeconds: 600 }))
  )
    return empty(429);
  if (
    !(await allowRequest({
      scope: "geocode-day",
      limit: 2000,
      windowSeconds: 86400,
      global: true,
    }))
  )
    return empty(429);

  if (search) {
    const results = await fetchGeoapify(search);
    return results ? ok(results) : empty(502);
  }

  // Reverse geocoding: Geoapify if configured, otherwise (or if it fails)
  // OpenStreetMap.
  if (point) {
    if (apiKey) {
      const url = new URL("https://api.geoapify.com/v1/geocode/reverse");
      url.searchParams.set("lat", String(point.lat));
      url.searchParams.set("lon", String(point.lng));
      url.searchParams.set("lang", "en");
      url.searchParams.set("apiKey", apiKey);
      const results = await fetchGeoapify(url);
      if (results && results.length > 0) return ok(results);
    }
    const fallback = await fetchNominatim(point.lat, point.lng);
    return fallback ? ok(fallback) : empty(502);
  }

  return empty(400);
}
