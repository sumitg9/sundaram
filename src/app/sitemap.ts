import type { MetadataRoute } from "next";
import {
  getPublishedCategories,
  getPublishedProducts,
} from "@/lib/data/public-queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://sundaram-incense.example";

  const [categories, { items: products }] = await Promise.all([
    getPublishedCategories(),
    getPublishedProducts({ pageSize: 200 }),
  ]);

  const staticRoutes = [
    "",
    "/products",
    "/manufacturing",
    "/about",
    "/why-choose-us",
    "/wholesale",
    "/contact",
    "/privacy-policy",
    "/terms",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const categoryRoutes = categories.map((c) => ({
    url: `${siteUrl}/categories/${c.slug}`,
    lastModified: c.updated_at ? new Date(c.updated_at) : new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const productRoutes = products.map((p) => ({
    url: `${siteUrl}/products/${p.slug}`,
    lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
