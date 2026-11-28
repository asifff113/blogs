import { getConfig } from "@/lib/config";
import { listPublishedPosts } from "@/lib/queries";
import { excerptFrom, siteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function GET() {
  const cfg = await getConfig();
  if (!cfg.features.rss) return new Response("Not found", { status: 404 });
  const { posts } = await listPublishedPosts({ perPage: 30 });
  const base = siteUrl();
  const items = posts
    .map((p) => `<item>
  <title>${esc(p.title)}</title>
  <link>${base}/blog/${p.slug}</link>
  <guid isPermaLink="true">${base}/blog/${p.slug}</guid>
  <pubDate>${p.publishedAt?.toUTCString() ?? ""}</pubDate>
  ${p.category ? `<category>${esc(p.category.name)}</category>` : ""}
  <description>${esc(p.excerpt || excerptFrom(p.content, 300))}</description>
</item>`)
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(cfg.site.name)}</title>
  <link>${base}</link>
  <description>${esc(cfg.site.description)}</description>
  <language>${esc(cfg.site.language)}</language>
  <atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml" />
${items}
</channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
