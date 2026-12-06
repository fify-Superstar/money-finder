import type { MetadataRoute } from "next";
import { absoluteSiteUrl, publicPages } from "@/lib/site/publicSite";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-06");
  return publicPages().map((page) => ({
    url: absoluteSiteUrl(page.path),
    lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
