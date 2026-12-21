import type { MetadataRoute } from "next";
import { seoConfig } from "@/lib/seo";
import { getAllProducts } from "@/lib/accessories";

const staticRoutes = [
  "",
  "/produk",
  "/flash-sale",
  "/bundling",
  "/keranjang",
  "/checkout",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${seoConfig.siteUrl}${route}`,
    lastModified: now,
    changeFrequency:
      route === "" || route === "/flash-sale" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/produk" || route === "/flash-sale" ? 0.9 : 0.7,
  }));

  const productEntries: MetadataRoute.Sitemap = getAllProducts().map(
    (product) => ({
      url: `${seoConfig.siteUrl}/produk/${product.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    })
  );

  return [...staticEntries, ...productEntries];
}
