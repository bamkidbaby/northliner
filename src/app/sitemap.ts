import type { MetadataRoute } from "next";
import { fleet, services } from "@/lib/data";
export default function sitemap(): MetadataRoute.Sitemap { const base = "https://northline.ng"; return ["", "/about", "/services", "/fleet", "/corporate", "/booking", "/contact", ...services.map((s) => `/services/${s.slug}`), ...fleet.map((v) => `/fleet/${v.slug}`)].map((path) => ({ url: `${base}${path}`, lastModified: new Date(), changeFrequency: "monthly", priority: path === "" ? 1 : 0.7 })); }
