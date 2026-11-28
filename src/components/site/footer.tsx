import Link from "next/link";
import { Rss } from "lucide-react";
import type { SiteConfig } from "@/lib/site-config";
import { SOCIAL_PLATFORMS } from "@/lib/site-config";
import { fillYear } from "@/lib/utils";
import { SocialIcon } from "./icons";

export function socialHref(platform: string, url: string) {
  return platform === "email" && !url.startsWith("mailto:") ? `mailto:${url}` : url;
}

export function SocialLinks({ social }: { social: SiteConfig["social"] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {social.map((s) => (
        <a
          key={s.platform + s.url}
          href={socialHref(s.platform, s.url)}
          target="_blank"
          rel="noopener noreferrer"
          title={SOCIAL_PLATFORMS.find((x) => x.value === s.platform)?.label ?? s.platform}
          aria-label={SOCIAL_PLATFORMS.find((x) => x.value === s.platform)?.label ?? s.platform}
          className="h-9 w-9 grid place-items-center rounded-full border border-line text-muted hover:text-primary hover:border-primary transition-colors"
        >
          <SocialIcon platform={s.platform} />
        </a>
      ))}
    </div>
  );
}

export function SiteFooter({ cfg }: { cfg: SiteConfig }) {
  const p = cfg.profile;
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="container-site py-12 grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="font-heading text-xl font-semibold text-primary">{cfg.site.name}</p>
          {p.title || p.affiliation ? (
            <p className="mt-2 text-sm text-muted">{[p.title, p.department, p.affiliation].filter(Boolean).join(", ")}</p>
          ) : null}
          {cfg.footer.showSocial && cfg.social.length ? (
            <div className="mt-5">
              <SocialLinks social={cfg.social} />
            </div>
          ) : null}
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Explore</p>
          <ul className="mt-3 space-y-2 text-sm">
            {cfg.nav.map((n) => (
              <li key={n.href + n.label}>
                <Link href={n.href} className="hover:text-primary">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          {cfg.footer.links.length ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Links</p>
              <ul className="mt-3 space-y-2 text-sm">
                {cfg.footer.links.map((n) => (
                  <li key={n.href + n.label}>
                    <Link href={n.href} className="hover:text-primary">
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {cfg.features.rss ? (
            <a href="/rss.xml" className="mt-4 inline-flex items-center gap-2 text-sm text-muted hover:text-primary">
              <Rss className="h-4 w-4" /> RSS feed
            </a>
          ) : null}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-site py-5 text-xs text-muted">{fillYear(cfg.footer.text)}</div>
      </div>
    </footer>
  );
}
