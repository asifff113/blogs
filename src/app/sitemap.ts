import type { MetadataRoute } from "next";
import { listPublishedPageLinks, listPublishedPosts } from "@/lib/queries";
import { siteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [{ posts }, pages] = await Promise.all([listPublishedPosts({ perPage: 1000 }), listPublishedPageLinks()]);
  const staticRoutes = ["", "/blog", "/research", "/publications", "/about", "/contact"].map((p) => ({
    url: `${base}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  return [
    ...staticRoutes,
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.publishedAt ?? undefined, priority: 0.8 })),
    ...pages.map((p) => ({ url: `${base}/${p.slug}`, lastModified: p.updatedAt, priority: 0.5 })),
  ];
}
