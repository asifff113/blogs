import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import type { PostCard as PostCardData } from "@/lib/queries";
import { excerptFrom, formatDate, readingTime, cn } from "@/lib/utils";

export function PostMeta({ post, showReadingTime }: { post: PostCardData; showReadingTime: boolean }) {
  return (
    <p className="text-[0.8rem] text-muted flex flex-wrap items-center gap-x-2 gap-y-1">
      <time dateTime={post.publishedAt?.toISOString()}>{formatDate(post.publishedAt)}</time>
      {showReadingTime ? (
        <>
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {readingTime(post.content)} min read
          </span>
        </>
      ) : null}
    </p>
  );
}

export function PostCard({ post, showReadingTime = true, layout = "grid" }: {
  post: PostCardData; showReadingTime?: boolean; layout?: "grid" | "list";
}) {
  const excerpt = post.excerpt || excerptFrom(post.content);
  if (layout === "list") {
    return (
      <article className="card card-hover p-5 sm:p-6 flex flex-col sm:flex-row gap-5">
        {post.coverImage ? (
          <Link href={`/blog/${post.slug}`} className="sm:w-56 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.coverImage} alt="" className="w-full aspect-[16/10] object-cover rounded-[var(--r)]" />
          </Link>
        ) : null}
        <div className="min-w-0 flex-1">
          {post.category ? (
            <Link href={`/blog?category=${post.category.slug}`} className="tag-pill">{post.category.name}</Link>
          ) : null}
          <h3 className="mt-3 text-xl font-semibold leading-snug">
            <Link href={`/blog/${post.slug}`} className="hover:text-primary">{post.title}</Link>
          </h3>
          <p className="mt-2 text-[0.95rem] text-muted line-clamp-2">{excerpt}</p>
          <div className="mt-3"><PostMeta post={post} showReadingTime={showReadingTime} /></div>
        </div>
      </article>
    );
  }
  return (
    <article className="card card-hover overflow-hidden flex flex-col">
      {post.coverImage ? (
        <Link href={`/blog/${post.slug}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.coverImage} alt="" className="w-full aspect-[16/9] object-cover" />
        </Link>
      ) : null}
      <div className="p-5 sm:p-6 flex flex-col flex-1">
        {post.category ? (
          <div>
            <Link href={`/blog?category=${post.category.slug}`} className="tag-pill">{post.category.name}</Link>
          </div>
        ) : null}
        <h3 className="mt-3 text-[1.2rem] font-semibold leading-snug">
          <Link href={`/blog/${post.slug}`} className="hover:text-primary">{post.title}</Link>
        </h3>
        <p className="mt-2 text-[0.93rem] text-muted line-clamp-3 flex-1">{excerpt}</p>
        <div className="mt-4"><PostMeta post={post} showReadingTime={showReadingTime} /></div>
      </div>
    </article>
  );
}

export function PostGrid({ posts, showReadingTime, layout = "grid" }: {
  posts: PostCardData[]; showReadingTime: boolean; layout?: "grid" | "list";
}) {
  return (
    <div className={cn(layout === "grid" ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3" : "grid gap-5")}>
      {posts.map((p) => <PostCard key={p.id} post={p} showReadingTime={showReadingTime} layout={layout} />)}
    </div>
  );
}

export function SectionHeading({ title, href, linkLabel }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-8">
      <h2 className="text-[1.75rem] sm:text-[2rem] font-semibold leading-tight">{title}</h2>
      {href ? (
        <Link href={href} className="shrink-0 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:gap-2 transition-all">
          {linkLabel ?? "View all"} <ArrowRight className="h-4 w-4" />
        </Link>
      ) : null}
    </div>
  );
}

export function PageIntro({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <section className="border-b border-line bg-surface">
      <div className="container-site py-12 sm:py-16">
        <h1 className="text-[2.2rem] sm:text-[2.8rem] font-semibold leading-tight text-primary">{title}</h1>
        {intro ? <p className="mt-3 max-w-2xl text-lg text-muted">{intro}</p> : null}
        {children}
      </div>
    </section>
  );
}
