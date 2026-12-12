import type { MetadataRoute } from "next";
import { getFleet, getServices } from "@/lib/queries";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> { const [fleet, services] = await Promise.all([getFleet(), getServices()]); const base = "https://northline.ng"; return ["", "/about", "/services", "/fleet", "/corporate", "/booking", "/contact", ...services.map((s) => `/services/${s.slug}`), ...fleet.map((v) => `/fleet/${v.slug}`)].map((path) => ({ url: `${base}${path}`, lastModified: new Date(), changeFrequency: "monthly", priority: path === "" ? 1 : 0.7 })); }
