import type { MetadataRoute } from "next";
import { absoluteSiteUrl } from "@/lib/site/publicSite";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/assessment",
        "/results",
        "/success",
        "/unlock",
        "/admin",
        "/api/",
        "/dev",
      ],
    },
    sitemap: absoluteSiteUrl("/sitemap.xml"),
  };
}