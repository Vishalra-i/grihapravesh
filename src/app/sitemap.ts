import type { MetadataRoute } from "next";
import { getPublishedProducts } from "@/lib/queries/catalogue";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://grihapravesh.site").replace(/\/$/, "");
  const pages: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/products`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/collections`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/inspiration`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/outlets`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/franchise`, changeFrequency: "monthly", priority: 0.6 },
  ];

  try {
    const products = await getPublishedProducts();
    return [
      ...pages,
      ...products.map((product) => ({
        url: `${baseUrl}/products/${encodeURIComponent(product.slug)}`,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
    ];
  } catch {
    // Keep the static public URLs available if the catalogue database is temporarily unavailable.
    return pages;
  }
}
