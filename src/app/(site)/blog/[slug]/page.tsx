import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Clock, MessageSquare } from "lucide-react";
import { eq, sql } from "drizzle-orm";
import { db, posts } from "@/db";
import { getConfig } from "@/lib/config";
import { getAdjacentPosts, getApprovedComments, getPostBySlug, getRelatedPosts } from "@/lib/queries";
import { PostGrid } from "@/components/site/post-card";
import { CommentForm } from "@/components/site/forms";
import { ShareButtons } from "@/components/site/share-buttons";
import { excerptFrom, formatDate, readingTime, siteUrl } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Not found" };
  const description = post.seoDescription || post.excerpt || excerptFrom(post.content, 160);
  return {
    title: post.seoTitle || post.title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.seoTitle || post.title,
      description,
      publishedTime: post.publishedAt?.toISOString(),
      images: post.coverImage ? [post.coverImage] : undefined,
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const [cfg, post] = await Promise.all([getConfig(), getPostBySlug(slug)]);
  if (!post) notFound();

  await db.update(posts).set({ views: sql`${posts.views} + 1` }).where(eq(posts.id, post.id));

  const [related, adjacent, approved] = await Promise.all([
    cfg.features.relatedPosts ? getRelatedPosts(post.id, post.categoryId) : [],
    getAdjacentPosts(post.publishedAt, post.id),
    cfg.features.comments ? getApprovedComments(post.id) : [],
  ]);
  const url = `${siteUrl()}/blog/${post.slug}`;
  const author = cfg.profile.name || post.authorName || cfg.site.name;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: { "@type": "Person", name: author },
    image: post.coverImage || undefined,
    mainEntityOfPage: url,
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="bg-surface border-b border-line">
        <div className="container-site py-12 sm:py-16 max-w-4xl">
          <Link href="/blog" className="inline-flex items-center gap-1 text-sm text-muted hover:text-primary">
            <ArrowLeft className="h-4 w-4" /> Back to blog
          </Link>
          {post.category ? (
            <div className="mt-6"><Link href={`/blog?category=${post.category.slug}`} className="tag-pill">{post.category.name}</Link></div>
          ) : null}
          <h1 className="mt-4 text-[2.1rem] sm:text-[2.9rem] font-semibold leading-[1.12] text-ink">{post.title}</h1>
          {post.excerpt ? <p className="mt-4 text-lg sm:text-xl text-muted leading-relaxed">{post.excerpt}</p> : null}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
            <span className="font-medium text-ink">{author}</span>
            <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" />{formatDate(post.publishedAt, { year: "numeric", month: "long", day: "numeric" })}</span>
            {cfg.features.readingTime ? (
              <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" />{readingTime(post.content)} min read</span>
            ) : null}
            {cfg.features.comments && approved.length ? (
              <a href="#comments" className="inline-flex items-center gap-1.5 hover:text-primary"><MessageSquare className="h-4 w-4" />{approved.length}</a>
            ) : null}
          </div>
        </div>
      </header>

      {post.coverImage ? (
        <div className="container-site max-w-5xl -mb-2 mt-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.coverImage} alt="" className="w-full max-h-[520px] object-cover rounded-[var(--r)]" />
        </div>
      ) : null}

      <div className="container-site max-w-4xl mt-10">
        <div className="prose prose-lg prose-theme" dangerouslySetInnerHTML={{ __html: post.content }} />

        {post.tags.length ? (
          <div className="mt-10 flex flex-wrap gap-2">
            {post.tags.map((t) => (
              <Link key={t.slug} href={`/blog?tag=${t.slug}`} className="text-sm rounded-[var(--r)] px-2.5 py-1 bg-surface border border-line hover:text-primary hover:border-primary">
                #{t.name}
              </Link>
            ))}
          </div>
        ) : null}

        {cfg.features.shareButtons ? (
          <div className="mt-8 pt-6 border-t border-line">
            <ShareButtons url={url} title={post.title} />
          </div>
        ) : null}

        {cfg.features.authorBox ? (
          <aside className="mt-10 card p-6 flex gap-5 items-start">
            {cfg.profile.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cfg.profile.photoUrl} alt="" className="h-16 w-16 rounded-full object-cover shrink-0" />
            ) : (
              <div className="h-16 w-16 rounded-full bg-primary text-on-primary grid place-items-center font-semibold shrink-0">{cfg.site.logoText || "A"}</div>
            )}
            <div>
              <p className="text-xs uppercase tracking-wider text-muted font-semibold">Written by</p>
              <p className="font-heading text-lg font-semibold mt-0.5">{author}</p>
              {cfg.profile.shortBio ? <p className="mt-1 text-sm text-muted">{cfg.profile.shortBio}</p> : null}
              <Link href="/about" className="mt-2 inline-block text-sm font-semibold text-primary">More about the author</Link>
            </div>
          </aside>
        ) : null}

        {adjacent.prev || adjacent.next ? (
          <nav className="mt-10 grid gap-4 sm:grid-cols-2">
            {adjacent.prev ? (
              <Link href={`/blog/${adjacent.prev.slug}`} className="card card-hover p-5">
                <span className="text-xs text-muted inline-flex items-center gap-1"><ArrowLeft className="h-3 w-3" /> Previous</span>
                <span className="block mt-1 font-semibold">{adjacent.prev.title}</span>
              </Link>
            ) : <span />}
            {adjacent.next ? (
              <Link href={`/blog/${adjacent.next.slug}`} className="card card-hover p-5 sm:text-right">
                <span className="text-xs text-muted inline-flex items-center gap-1">Next <ArrowRight className="h-3 w-3" /></span>
                <span className="block mt-1 font-semibold">{adjacent.next.title}</span>
              </Link>
            ) : null}
          </nav>
        ) : null}

        {cfg.features.comments && post.allowComments ? (
          <section id="comments" className="mt-16 scroll-mt-24">
            <h2 className="text-2xl font-semibold">Comments {approved.length ? <span className="text-muted">({approved.length})</span> : null}</h2>
            <div className="mt-6 space-y-4">
              {approved.map((c) => (
                <div key={c.id} className="card p-5">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-primary-soft text-primary grid place-items-center text-sm font-semibold">
                      {c.name.slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{c.name}</p>
                      <p className="text-xs text-muted">{formatDate(c.createdAt)}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-[0.95rem] whitespace-pre-line">{c.content}</p>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <h3 className="text-lg font-semibold mb-4">Leave a comment</h3>
              <CommentForm postId={post.id} />
            </div>
          </section>
        ) : null}
      </div>

      {related.length ? (
        <section className="container-site mt-20">
          <h2 className="text-2xl font-semibold mb-6">Related posts</h2>
          <PostGrid posts={related} showReadingTime={cfg.features.readingTime} />
        </section>
      ) : null}
    </article>
  );
}
