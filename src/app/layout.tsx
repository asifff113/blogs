import type { Metadata } from "next";
import "./globals.css";
import { getConfig } from "@/lib/config";
import { fontStack, googleFontsHref } from "@/lib/site-config";
import { siteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getConfig();
  const description = cfg.seo.description || cfg.site.description;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: cfg.site.name, template: cfg.seo.titleTemplate || `%s | ${cfg.site.name}` },
    description,
    keywords: cfg.seo.keywords,
    icons: cfg.site.faviconUrl ? { icon: cfg.site.faviconUrl } : undefined,
    openGraph: {
      type: "website",
      siteName: cfg.site.name,
      title: cfg.site.name,
      description,
      images: cfg.seo.ogImage ? [cfg.seo.ogImage] : undefined,
    },
    alternates: cfg.features.rss ? { types: { "application/rss+xml": "/rss.xml" } } : undefined,
  };
}

/** Only allow plain CSS color/size tokens into the injected <style>. */
function safe(v: string | number) {
  return String(v).replace(/[;{}<>]/g, "");
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cfg = await getConfig();
  const t = cfg.theme;
  const c = t.colors;
  const vars =
    `:root{--c-bg:${safe(c.background)};--c-surface:${safe(c.surface)};--c-text:${safe(c.text)};` +
    `--c-muted:${safe(c.muted)};--c-primary:${safe(c.primary)};--c-primary-text:${safe(c.primaryText)};` +
    `--c-accent:${safe(c.accent)};--c-border:${safe(c.border)};--f-heading:${safe(fontStack(t.headingFont))};` +
    `--f-body:${safe(fontStack(t.bodyFont))};--r:${Number(t.radius) || 0}px;--content-w:${Number(t.contentWidth) || 1160}px;` +
    `--base-size:${Number(t.baseFontSize) || 17}px}`;
  const css = (vars + "\n" + (cfg.customCss || "")).replace(/<\/style/gi, "");
  return (
    <html lang={cfg.site.language || "en"}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={googleFontsHref([t.headingFont, t.bodyFont, "Inter"])} />
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body className="min-h-screen bg-[var(--c-bg)]">{children}</body>
    </html>
  );
}
