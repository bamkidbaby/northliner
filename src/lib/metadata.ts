import type { Metadata } from "next";

const siteUrl = "https://northline.ng";

export function createMetadata(title: string, description: string, path = "/"): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: `${siteUrl}${path}`, siteName: "Northline", locale: "en_NG", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}
