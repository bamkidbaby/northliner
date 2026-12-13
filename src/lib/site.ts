/**
 * Single source of truth for the public site URL and business details.
 *
 * Set NEXT_PUBLIC_SITE_URL in Vercel (e.g. https://northline.ng) once you own
 * the domain. Until then it falls back to the Vercel production URL, so
 * canonicals, sitemap, robots and OG tags never point at a domain you don't own.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/+$/, "")}`;

  return "http://localhost:3000";
}

export const SITE_URL = resolveSiteUrl();

export const SITE = {
  name: "Northline",
  tagline: "Premium Transportation",
  description:
    "Premium executive transportation, airport transfers, corporate mobility, and intercity travel across Nigeria.",
  // NOTE: placeholders from the footer. Replace with real details before launch.
  phone: "+2348090002400",
  phoneDisplay: "+234 809 000 2400",
  email: "journeys@northline.ng",
  address: {
    street: "12 Admiralty Way, Lekki Phase 1",
    city: "Lagos",
    region: "Lagos",
    country: "NG",
  },
  cities: ["Lagos", "Abuja", "Ibadan", "Port Harcourt", "Benin", "Abeokuta"],
} as const;
