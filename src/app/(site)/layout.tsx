import { getConfig } from "@/lib/config";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const cfg = await getConfig();
  return (
    <div className="site min-h-screen flex flex-col" data-card={cfg.theme.cardStyle}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-3 focus:bg-surface">
        Skip to content
      </a>
      <SiteHeader
        name={cfg.site.name}
        tagline={cfg.site.tagline}
        logoUrl={cfg.site.logoUrl}
        logoText={cfg.site.logoText}
        nav={cfg.nav}
        style={cfg.theme.headerStyle}
        sticky={cfg.theme.stickyHeader}
        showSearch={cfg.features.search}
      />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter cfg={cfg} />
    </div>
  );
}
