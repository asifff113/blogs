import type { Metadata } from "next";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { getConfig } from "@/lib/config";
import { listCategoriesWithCounts, listPopularTags, listPublishedPosts } from "@/lib/queries";
import { PageIntro, PostGrid } from "@/components/site/post-card";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getConfig();
  return { title: cfg.blog.title, description: cfg.blog.intro };
}

function buildHref(base: Record<string, string | undefined>, patch: Record<string, string | undefined>) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...base, ...patch })) if (v) params.set(k, v);
  const qs = params.toString();
  return qs ? `/blog?${qs}` : "/blog";
}

export default async function BlogPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
  const q = one(sp.q)?.slice(0, 100);
  const category = one(sp.category);
  const tag = one(sp.tag);
  const page = Number(one(sp.page)) || 1;

  const cfg = await getConfig();
  const [result, cats, tags] = await Promise.all([
    listPublishedPosts({ page, perPage: cfg.blog.postsPerPage, q, category, tag }),
    listCategoriesWithCounts(),
    listPopularTags(24),
  ]);
  const current = { q, category, tag };
  const activeCat = cats.find((c) => c.slug === category);
  const filtered = Boolean(q || category || tag);

  return (
    <>
      <PageIntro title={activeCat ? activeCat.name : cfg.blog.title} intro={activeCat?.description || cfg.blog.intro}>
        {cfg.features.search ? (
          <form id="search" action="/blog" className="mt-8 max-w-xl relative scroll-mt-28">
            {category ? <input type="hidden" name="category" value={category} /> : null}
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search articles…"
              aria-label="Search articles"
              className="field pl-10 pr-24"
            />
            <button className="btn btn-primary absolute right-1 top-1/2 -translate-y-1/2 !py-1.5">Search</button>
          </form>
        ) : null}
      </PageIntro>

      <div className="container-site mt-10">
        <div className="flex flex-wrap gap-2">
          <Link href={buildHref({ q }, {})} className={cn("rounded-full border px-3.5 py-1.5 text-sm font-medium", !category ? "bg-primary text-on-primary border-primary" : "border-line hover:border-primary")}>
            All
          </Link>
          {cats.filter((c) => c.count > 0).map((c) => (
            <Link
              key={c.id}
              href={buildHref(current, { category: c.slug, page: undefined })}
              className={cn("rounded-full border px-3.5 py-1.5 text-sm font-medium", category === c.slug ? "bg-primary text-on-primary border-primary" : "border-line hover:border-primary")}
            >
              {c.name} <span className="opacity-60">{c.count}</span>
            </Link>
          ))}
        </div>

        {filtered ? (
          <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-muted">
            <span>{result.total} {result.total === 1 ? "result" : "results"}</span>
            {q ? <span>for “<strong className="text-ink">{q}</strong>”</span> : null}
            {tag ? <span>tagged <strong className="text-ink">#{tags.find((t) => t.slug === tag)?.name ?? tag}</strong></span> : null}
            <Link href="/blog" className="inline-flex items-center gap-1 text-primary font-medium ml-2"><X className="h-3.5 w-3.5" /> Clear filters</Link>
          </div>
        ) : null}

        <div className="mt-8">
          {result.posts.length ? (
            <PostGrid posts={result.posts} showReadingTime={cfg.features.readingTime} layout={cfg.theme.postListStyle} />
          ) : (
            <div className="card p-10 text-center">
              <p className="font-heading text-xl font-semibold">No posts found</p>
              <p className="mt-2 text-muted">Try a different search or browse all posts.</p>
            </div>
          )}
        </div>

        {result.pages > 1 ? (
          <nav className="mt-12 flex items-center justify-center gap-2" aria-label="Pagination">
            {Array.from({ length: result.pages }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                href={buildHref(current, { page: n === 1 ? undefined : String(n) })}
                aria-current={n === result.page ? "page" : undefined}
                className={cn("h-10 min-w-10 px-3 grid place-items-center rounded-[var(--r)] border text-sm font-medium", n === result.page ? "bg-primary text-on-primary border-primary" : "border-line hover:border-primary")}
              >
                {n}
              </Link>
            ))}
          </nav>
        ) : null}

        {tags.length ? (
          <div className="mt-16">
            <h2 className="text-lg font-semibold">Browse by tag</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {tags.map((t) => (
                <Link key={t.slug} href={buildHref({}, { tag: t.slug })} className={cn("text-sm rounded-[var(--r)] px-2.5 py-1 bg-surface border border-line hover:text-primary hover:border-primary", tag === t.slug && "border-primary text-primary")}>
                  #{t.name}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
