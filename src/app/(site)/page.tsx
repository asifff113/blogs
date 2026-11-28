import Link from "next/link";
import { ArrowRight, Mail, MapPin } from "lucide-react";
import { getConfig } from "@/lib/config";
import { getFeaturedPost, listFeaturedPublications, listPublishedPosts, listResearchAreas } from "@/lib/queries";
import { PostGrid, PostMeta, SectionHeading } from "@/components/site/post-card";
import { PublicationItem } from "@/components/site/publication-item";
import { NewsletterForm } from "@/components/site/forms";
import { ResearchIcon } from "@/components/site/icons";
import { SocialLinks } from "@/components/site/footer";
import type { SiteConfig } from "@/lib/site-config";
import { excerptFrom, cn } from "@/lib/utils";

function initials(name: string) {
  return name
    .replace(/^(dr|prof)\.?\s+/i, "")
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function Hero({ cfg }: { cfg: SiteConfig }) {
  const h = cfg.hero;
  const style = cfg.theme.heroStyle;
  const ctas = (
    <div className={cn("mt-8 flex flex-wrap gap-3", style === "centered" && "justify-center")}>
      {h.primaryCta.label ? (
        <Link href={h.primaryCta.href || "/blog"} className="btn btn-primary">
          {h.primaryCta.label} <ArrowRight className="h-4 w-4" />
        </Link>
      ) : null}
      {h.secondaryCta.label ? (
        <Link href={h.secondaryCta.href || "/publications"} className="btn btn-outline">
          {h.secondaryCta.label}
        </Link>
      ) : null}
    </div>
  );
  const text = (
    <div className={cn(style === "centered" && "text-center mx-auto max-w-3xl")}>
      {h.eyebrow ? <p className="text-sm font-semibold uppercase tracking-[0.12em] text-accent-strong">{h.eyebrow}</p> : null}
      <h1 className="mt-4 text-[2.4rem] sm:text-[3.2rem] lg:text-[3.6rem] font-semibold leading-[1.08] text-primary">{h.title}</h1>
      {h.subtitle ? <p className={cn("mt-5 text-lg sm:text-xl text-muted leading-relaxed", style === "centered" ? "mx-auto max-w-2xl" : "max-w-xl")}>{h.subtitle}</p> : null}
      {ctas}
    </div>
  );

  if (style !== "split") {
    return (
      <section className="border-b border-line bg-surface">
        <div className="container-site py-16 sm:py-24">{text}</div>
      </section>
    );
  }

  const p = cfg.profile;
  return (
    <section className="border-b border-line bg-surface overflow-hidden">
      <div className="container-site py-14 sm:py-20 grid gap-12 lg:grid-cols-[1.25fr_1fr] items-center">
        {text}
        <div className="relative">
          <div aria-hidden className="absolute -inset-6 rounded-[calc(var(--r)*2)] bg-primary-soft rotate-2" />
          <div className="relative card p-6 sm:p-8">
            {h.imageUrl || p.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={h.imageUrl || p.photoUrl} alt={p.name} className="w-full aspect-[4/3] object-cover rounded-[var(--r)]" />
            ) : (
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 shrink-0 rounded-full bg-primary text-on-primary grid place-items-center text-2xl font-heading font-semibold">
                  {cfg.site.logoText || initials(p.name)}
                </div>
                <div>
                  <p className="font-heading text-xl font-semibold">{p.name}</p>
                  <p className="text-sm text-muted">{p.title}</p>
                </div>
              </div>
            )}
            <div className="mt-6 space-y-2 text-sm">
              {p.department || p.affiliation ? (
                <p className="flex items-start gap-2 text-muted">
                  <MapPin className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                  {[p.department, p.affiliation].filter(Boolean).join(", ")}
                </p>
              ) : null}
              {p.email ? (
                <p className="flex items-center gap-2 text-muted">
                  <Mail className="h-4 w-4 text-primary shrink-0" />
                  <a href={`mailto:${p.email}`} className="hover:text-primary">{p.email}</a>
                </p>
              ) : null}
            </div>
            {p.interests.length ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {p.interests.map((i) => (
                  <span key={i} className="rounded-full border border-line px-3 py-1 text-xs font-medium text-ink">{i}</span>
                ))}
              </div>
            ) : null}
            {cfg.social.length ? <div className="mt-5"><SocialLinks social={cfg.social} /></div> : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export default async function HomePage() {
  const cfg = await getConfig();
  const enabled = cfg.home.sections.filter((s) => s.enabled);
  const want = (id: string) => enabled.some((s) => s.id === id);

  const [featured, latest, research, pubs] = await Promise.all([
    want("featured") ? getFeaturedPost() : null,
    want("latest") ? listPublishedPosts({ perPage: cfg.home.latestCount + 1 }) : null,
    want("research") ? listResearchAreas() : [],
    want("publications") ? listFeaturedPublications(cfg.home.publicationsCount) : [],
  ]);
  const latestPosts = (latest?.posts ?? []).filter((p) => p.id !== featured?.id).slice(0, cfg.home.latestCount);
  const rt = cfg.features.readingTime;

  return (
    <>
      {enabled.map((section) => {
        switch (section.id) {
          case "hero":
            return <Hero key="hero" cfg={cfg} />;
          case "stats":
            return cfg.stats.length ? (
              <section key="stats" className="container-site mt-16">
                {section.title ? <h2 className="sr-only">{section.title}</h2> : null}
                <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
                  {cfg.stats.map((s) => (
                    <div key={s.label} className="card p-5 text-center">
                      <p className="font-heading text-[2.2rem] font-semibold text-primary leading-none">{s.value}</p>
                      <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted">{s.label}</p>
                    </div>
                  ))}
                </div>
                {cfg.statsNote ? <p className="mt-3 text-xs text-muted text-right">{cfg.statsNote}</p> : null}
              </section>
            ) : null;
          case "featured":
            return featured ? (
              <section key="featured" className="container-site mt-20">
                <SectionHeading title={section.title || "Featured article"} />
                <article className="card overflow-hidden grid md:grid-cols-2">
                  {featured.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={featured.coverImage} alt="" className="w-full h-full min-h-64 object-cover" />
                  ) : (
                    <div aria-hidden className="min-h-56 bg-primary-soft grid place-items-center p-10">
                      <p className="font-heading text-[5rem] leading-none text-primary/25 select-none">“</p>
                    </div>
                  )}
                  <div className="p-7 sm:p-10 flex flex-col justify-center">
                    {featured.category ? (
                      <div><Link href={`/blog?category=${featured.category.slug}`} className="tag-pill">{featured.category.name}</Link></div>
                    ) : null}
                    <h3 className="mt-4 text-[1.7rem] sm:text-[2rem] font-semibold leading-tight">
                      <Link href={`/blog/${featured.slug}`} className="hover:text-primary">{featured.title}</Link>
                    </h3>
                    <p className="mt-3 text-muted">{featured.excerpt || excerptFrom(featured.content, 240)}</p>
                    <div className="mt-4"><PostMeta post={featured} showReadingTime={rt} /></div>
                    <div className="mt-6">
                      <Link href={`/blog/${featured.slug}`} className="btn btn-primary">Read article <ArrowRight className="h-4 w-4" /></Link>
                    </div>
                  </div>
                </article>
              </section>
            ) : null;
          case "latest":
            return latestPosts.length ? (
              <section key="latest" className="container-site mt-20">
                <SectionHeading title={section.title || "Latest posts"} href="/blog" linkLabel="All posts" />
                <PostGrid posts={latestPosts} showReadingTime={rt} layout={cfg.theme.postListStyle} />
              </section>
            ) : null;
          case "research":
            return research.length ? (
              <section key="research" className="mt-20 bg-surface border-y border-line">
                <div className="container-site py-16">
                  <SectionHeading title={section.title || "Research areas"} href="/research" linkLabel="Learn more" />
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {research.map((r) => (
                      <div key={r.id} className="p-6 rounded-[var(--r)] border border-line bg-bg">
                        <div className="h-11 w-11 rounded-[var(--r)] bg-primary-soft text-primary grid place-items-center">
                          <ResearchIcon name={r.icon} className="h-5 w-5" />
                        </div>
                        <h3 className="mt-4 text-lg font-semibold">{r.title}</h3>
                        <p className="mt-2 text-sm text-muted leading-relaxed">{r.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            ) : null;
          case "publications":
            return pubs.length ? (
              <section key="publications" className="container-site mt-20">
                <SectionHeading title={section.title || "Selected publications"} href="/publications" linkLabel="All publications" />
                <div className="grid gap-4">
                  {pubs.map((p) => <PublicationItem key={p.id} pub={p} highlight={cfg.profile.authorAliases} />)}
                </div>
              </section>
            ) : null;
          case "about":
            return (
              <section key="about" className="container-site mt-20">
                <div className="card p-8 sm:p-10 grid gap-8 md:grid-cols-[auto_1fr] items-center">
                  {cfg.profile.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cfg.profile.photoUrl} alt={cfg.profile.name} className="h-36 w-36 rounded-full object-cover" />
                  ) : null}
                  <div>
                    <h2 className="text-[1.75rem] font-semibold">{section.title || "About me"}</h2>
                    <p className="mt-3 text-muted text-lg leading-relaxed">{cfg.profile.shortBio}</p>
                    <Link href="/about" className="mt-5 inline-flex items-center gap-1 font-semibold text-primary">
                      Read more <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </section>
            );
          case "newsletter":
            return cfg.features.newsletter ? (
              <section key="newsletter" className="container-site mt-20">
                <div className="rounded-[calc(var(--r)*1.5)] bg-primary text-on-primary p-8 sm:p-12 grid gap-6 md:grid-cols-2 items-center">
                  <div>
                    <h2 className="text-[1.75rem] sm:text-[2rem] font-semibold">{section.title || cfg.newsletter.title}</h2>
                    <p className="mt-2 opacity-85">{cfg.newsletter.text}</p>
                  </div>
                  <div className="[&_.field]:bg-white [&_.field]:text-slate-900 [&_.btn-primary]:bg-accent [&_.btn-primary]:text-white [&_[role=status]]:text-white">
                    <NewsletterForm buttonLabel={cfg.newsletter.buttonLabel} compact />
                  </div>
                </div>
              </section>
            ) : null;
          default:
            return null;
        }
      })}
    </>
  );
}
