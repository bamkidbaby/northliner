import type { MetadataRoute } from "next";
import { getFleet, getServices } from "@/lib/queries";
import { SITE_URL } from "@/lib/site";

const STATIC_PATHS = [
  "",
  "/about",
  "/services",
  "/fleet",
  "/corporate",
  "/booking",
  "/contact",
  "/privacy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // If the database is unreachable (e.g. during a build), still return the static pages.
  const [fleet, services] = await Promise.all([
    getFleet().catch(() => []),
    getServices().catch(() => []),
  ]);

  const paths = [
    ...STATIC_PATHS,
    ...services.map((s) => `/services/${s.slug}`),
    ...fleet.map((v) => `/fleet/${v.slug}`),
  ];

  const now = new Date();

  return paths.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path.split("/").length > 2 ? 0.6 : 0.8,
  }));
}
