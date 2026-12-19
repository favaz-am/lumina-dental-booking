import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/services/", "/book"],
        disallow: ["/admin", "/admin/", "/api/", "/book/confirmation/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}