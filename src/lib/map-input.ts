/**
 * Reads a location out of text a customer pasted from Google Maps:
 * - a pair of coordinates, e.g. "6.4281, 3.4219" (right-click a spot in
 *   Google Maps and click the numbers to copy them)
 * - a full Google Maps link containing the position
 * - a short Google Maps link (maps.app.goo.gl/...), which the server opens
 *   to find the full link
 *
 * Pure functions, safe to use in the browser and on the server.
 */

// A rough box around Nigeria. It is a sanity check, not a border.
const BOUNDS = { latMin: 4, latMax: 14, lngMin: 2.6, lngMax: 14.8 };

export const inNigeria = (lat: number, lng: number) =>
  lat >= BOUNDS.latMin &&
  lat <= BOUNDS.latMax &&
  lng >= BOUNDS.lngMin &&
  lng <= BOUNDS.lngMax;

export type MapInput =
  | { kind: "point"; lat: number; lng: number; name?: string }
  | { kind: "short-link"; url: string };

// google.com, www.google.com, maps.google.com, google.com.ng, google.co.uk ...
// (and nothing like google.evil.com or notgoogle.com).
const GOOGLE_HOST = /(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/i;

export const isGoogleHost = (hostname: string) => GOOGLE_HOST.test(hostname);

export const isShortLinkHost = (url: URL) =>
  url.hostname === "maps.app.goo.gl" ||
  (url.hostname === "goo.gl" && url.pathname.startsWith("/maps"));

const validPoint = (lat: number, lng: number) =>
  Number.isFinite(lat) &&
  Number.isFinite(lng) &&
  Math.abs(lat) <= 90 &&
  Math.abs(lng) <= 180;

const NUMBER = "-?\\d+(?:\\.\\d+)?";

export function parseMapInput(raw: string): MapInput | null {
  const text = raw.trim();
  if (!text || text.length > 2000) return null;

  // "6.4281, 3.4219"
  const pair = text.match(
    new RegExp(
      `^(-?\\d{1,2}(?:\\.\\d+)?)\\s*[,;\\s]\\s*(-?\\d{1,3}(?:\\.\\d+)?)$`,
    ),
  );
  if (pair) {
    const lat = Number(pair[1]);
    const lng = Number(pair[2]);
    return validPoint(lat, lng) ? { kind: "point", lat, lng } : null;
  }

  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  if (isShortLinkHost(url)) return { kind: "short-link", url: url.toString() };

  if (!isGoogleHost(url.hostname)) return null;
  if (!url.pathname.startsWith("/maps") && !url.hostname.startsWith("maps."))
    return null;

  // Most accurate first: the pin itself (!3d..!4d..), then the map centre
  // (@lat,lng), then ?q= / ?query= / ?ll= / ?destination= style links.
  let match =
    url.href.match(new RegExp(`!3d(${NUMBER})!4d(${NUMBER})`)) ??
    url.pathname.match(new RegExp(`@(${NUMBER}),(${NUMBER})`));
  if (!match) {
    for (const key of ["q", "query", "ll", "destination", "daddr"]) {
      const value = url.searchParams.get(key);
      const found = value?.match(
        new RegExp(`^\\s*(${NUMBER})\\s*,\\s*(${NUMBER})\\s*$`),
      );
      if (found) {
        match = found;
        break;
      }
    }
  }
  if (!match) return null;

  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (!validPoint(lat, lng)) return null;

  // /maps/place/Eko+Hotels+%26+Suites/@6.42,3.42,17z/...
  let name: string | undefined;
  const place = url.pathname.match(/\/maps\/place\/([^/]+)/);
  if (place) {
    try {
      const decoded = decodeURIComponent(place[1].replace(/\+/g, " ")).trim();
      // Skip names that are really just coordinates.
      if (decoded && !/^[-\d.,°'"NSEW\s]+$/i.test(decoded)) name = decoded;
    } catch {
      // Leave the name out.
    }
  }
  return { kind: "point", lat, lng, name };
}
