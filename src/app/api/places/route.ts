import { NextResponse, type NextRequest } from "next/server";
import { allowRequest } from "@/lib/rate-limit";
import {
  inNigeria,
  isGoogleHost,
  isShortLinkHost,
  parseMapInput,
} from "@/lib/map-input";

/**
 * Three lookups, all answering { results: [{ label, fullLabel, lat, lng, placeId }] }:
 *
 *   ?q=...            address suggestions as you type (needs GEOAPIFY_API_KEY,
 *                     else 503). Add &submit=1 for an explicit search (the
 *                     map's search box): works without a key via Nominatim.
 *   ?lat=...&lng=...  reverse geocoding: Geoapify if keyed, otherwise (or if
 *                     it fails) OpenStreetMap's Nominatim
 *   ?link=...         opens a Google Maps short link and reads its position
 *
 * `label` is a short, customer-friendly address (place or street, area, city).
 * `fullLabel` is the complete address, with postcode and country, which is
 * saved with the booking for the team and the driver but not shown to
 * customers.
 */

const LAGOS = { lat: 6.5244, lng: 3.3792 };

// Nominatim's usage policy asks for an identifying User-Agent. Optionally add
// a contact (your site URL or an email) with NOMINATIM_CONTACT.
const USER_AGENT = `NorthlineWebsite/1.0${
  process.env.NOMINATIM_CONTACT ? ` (${process.env.NOMINATIM_CONTACT})` : ""
}`;

type Result = {
  label: string;
  fullLabel: string;
  lat: number;
  lng: number;
  placeId: string | null;
};

type GeoapifyProperties = {
  formatted?: string;
  name?: string;
  housenumber?: string;
  street?: string;
  suburb?: string;
  district?: string;
  neighbourhood?: string;
  city?: string;
  town?: string;
  state?: string;
  address_line1?: string;
  lat?: number;
  lon?: number;
  place_id?: string;
};

type NominatimResponse = {
  place_id?: number;
  lat?: string;
  lon?: string;
  display_name?: string;
  name?: string;
  address?: Record<string, string | undefined>;
};

const empty = (status: number) =>
  NextResponse.json({ results: [] }, { status });

const ok = (results: Result[]) =>
  NextResponse.json(
    { results },
    { headers: { "Cache-Control": "private, max-age=300" } },
  );

/** Joins the parts that exist, skipping repeats ("Lekki, Lekki, Lagos"). */
function joinUnique(parts: (string | undefined | null)[]) {
  const seen = new Set<string>();
  const kept: string[] = [];
  for (const part of parts) {
    const value = part?.trim();
    if (!value) continue;
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push(value);
  }
  return kept.join(", ");
}

/** "Eko Hotels & Suites, Victoria Island, Lagos": no postcode, LGA or country. */
function shortGeoapify(p: GeoapifyProperties) {
  const street = [p.housenumber, p.street].filter(Boolean).join(" ");
  return (
    joinUnique([
      p.name || street,
      p.suburb || p.district || p.neighbourhood,
      p.city || p.town || p.state,
    ]) ||
    p.address_line1 ||
    p.formatted ||
    ""
  );
}

function shortNominatim(data: NominatimResponse) {
  const a = data.address ?? {};
  const street = [a.house_number, a.road].filter(Boolean).join(" ");
  return (
    joinUnique([
      data.name || street,
      a.suburb || a.neighbourhood || a.city_district,
      a.city || a.town || a.village || a.state,
    ]) ||
    data.display_name ||
    ""
  );
}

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
    const data = (await response.json()) as {
      features?: { properties?: GeoapifyProperties }[];
    };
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
          label: shortGeoapify(p),
          fullLabel: p.formatted,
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
  url.searchParams.set("addressdetails", "1");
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
    const data = (await response.json()) as NominatimResponse;
    if (!data.display_name) return [];
    return [
      {
        label: shortNominatim(data),
        fullLabel: data.display_name,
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

/**
 * Explicit search through Nominatim, used when there's no Geoapify key. Only
 * ever called when someone presses Search, never as they type (Nominatim's
 * policy forbids search-as-you-type).
 */
async function fetchNominatimSearch(q: string): Promise<Result[] | null> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("q", q);
  url.searchParams.set("countrycodes", "ng");
  url.searchParams.set("limit", "5");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("accept-language", "en");
  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
      headers: { "User-Agent": USER_AGENT },
    });
    if (!response.ok) {
      console.error("Nominatim search failed with status", response.status);
      return null;
    }
    const data = (await response.json()) as NominatimResponse[];
    return data.flatMap((item) => {
      const lat = Number(item.lat);
      const lng = Number(item.lon);
      if (
        !item.display_name ||
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        !inNigeria(lat, lng)
      )
        return [];
      return [
        {
          label: shortNominatim(item),
          fullLabel: item.display_name,
          lat,
          lng,
          placeId: item.place_id ? `osm-${item.place_id}` : null,
        },
      ];
    });
  } catch (error) {
    console.error(
      "Nominatim search failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return null;
  }
}

/**
 * Follows a Google Maps short link (maps.app.goo.gl/...) by hand, only ever
 * visiting Google hosts, and reads the position from the full link it leads to.
 */
async function resolveShortLink(
  link: string,
): Promise<{ lat: number; lng: number; name?: string } | null> {
  let current = link;
  for (let hop = 0; hop < 5; hop++) {
    let url: URL;
    try {
      url = new URL(current);
    } catch {
      return null;
    }
    if (
      url.protocol !== "https:" ||
      !(isShortLinkHost(url) || isGoogleHost(url.hostname))
    )
      return null;

    const parsed = parseMapInput(url.toString());
    if (parsed?.kind === "point") return parsed;

    try {
      const response = await fetch(url, {
        redirect: "manual",
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; NorthlineWebsite/1.0)",
        },
      });
      const location = response.headers.get("location");
      if (response.status < 300 || response.status >= 400 || !location)
        return null;
      current = new URL(location, url).toString();
    } catch {
      return null;
    }
  }
  return null;
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.GEOAPIFY_API_KEY ?? "";
  const params = request.nextUrl.searchParams;
  const q = params.get("q")?.trim() ?? "";
  const latText = params.get("lat");
  const lngText = params.get("lng");
  const link = params.get("link")?.trim() ?? "";

  // Work out what is being asked before spending any rate-limit budget.
  let search: URL | null = null;
  let nominatimQuery: string | null = null;
  let point: { lat: number; lng: number } | null = null;

  if (q) {
    if (q.length < 3 || q.length > 120) return empty(400);
    // As-you-type suggestions need Geoapify (Nominatim's policy forbids
    // search-as-you-type). An explicit search (submit=1, from the map's search
    // box) also works without a key, through Nominatim.
    const submitted = params.get("submit") === "1";
    if (apiKey) {
      search = new URL(
        `https://api.geoapify.com/v1/geocode/${
          submitted ? "search" : "autocomplete"
        }`,
      );
      search.searchParams.set("text", q);
      search.searchParams.set("filter", "countrycode:ng");
      search.searchParams.set("bias", `proximity:${LAGOS.lng},${LAGOS.lat}`);
      search.searchParams.set("limit", "5");
      search.searchParams.set("lang", "en");
      search.searchParams.set("apiKey", apiKey);
    } else if (submitted) {
      nominatimQuery = q;
    } else {
      return empty(503);
    }
  } else if (latText !== null && lngText !== null) {
    const lat = Number(latText);
    const lng = Number(lngText);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || !inNigeria(lat, lng))
      return empty(400);
    point = { lat, lng };
  } else if (link) {
    if (link.length > 600) return empty(400);
    let url: URL;
    try {
      url = new URL(link);
    } catch {
      return empty(400);
    }
    if (
      url.protocol !== "https:" ||
      !(isShortLinkHost(url) || isGoogleHost(url.hostname))
    )
      return empty(400);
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

  if (nominatimQuery) {
    const results = await fetchNominatimSearch(nominatimQuery);
    return results ? ok(results) : empty(502);
  }

  if (search) {
    const results = await fetchGeoapify(search);
    return results ? ok(results) : empty(502);
  }

  if (link) {
    const found = await resolveShortLink(link);
    if (!found) return empty(404);
    // The browser checks the position is inside Nigeria and says so.
    return ok([
      {
        label: found.name ?? "",
        fullLabel: found.name ?? "",
        lat: found.lat,
        lng: found.lng,
        placeId: null,
      },
    ]);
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
