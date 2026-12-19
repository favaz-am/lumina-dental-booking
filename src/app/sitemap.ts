import type { MetadataRoute } from "next";
import { connectDB } from "@/lib/db";
import { Service } from "@/models/Service";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/book`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  try {
    await connectDB();
    const services = await Service.find({ isActive: true })
      .select("slug updatedAt")
      .lean();

    const serviceRoutes: MetadataRoute.Sitemap = services.map((service) => ({
      url: `${siteUrl}/services/${service.slug}`,
      lastModified: service.updatedAt || new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    return [...staticRoutes, ...serviceRoutes];
  } catch (error) {
    console.error("Sitemap DB fetch failed, returning static routes:", error);
    return staticRoutes;
  }
}