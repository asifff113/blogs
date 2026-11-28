import Link from "next/link";
import { and, desc, eq, ilike, type SQL } from "drizzle-orm";
import { ExternalLink, PenSquare, Star } from "lucide-react";
import { db, posts, categories } from "@/db";
import { Badge, EmptyState, LinkButton, PageHeader, inputCls } from "@/components/admin/ui";
import { formatDate, cn } from "@/lib/utils";

export const metadata = { title: "Posts" };

export default async function PostsAdmin({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status, q } = await searchParams;
  const conds: SQL[] = [];
  if (status === "draft" || status === "published") conds.push(eq(posts.status, status));
  if (q) conds.push(ilike(posts.title, `%${q}%`));
  const rows = await db
    .select({
      id: posts.id, title: posts.title, slug: posts.slug, status: posts.status, publishedAt: posts.publishedAt,
      updatedAt: posts.updatedAt, featured: posts.featured, views: posts.views, category: categories.name,
    })
    .from(posts)
    .leftJoin(categories, eq(categories.id, posts.categoryId))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(posts.updatedAt));
  const now = new Date();
  const tabs = [
    { label: "All", value: undefined },
    { label: "Published", value: "published" },
    { label: "Drafts", value: "draft" },
  ];

  return (
    <>
      <PageHeader
        title="Posts"
        description="Write, edit and publish blog articles."
        actions={<LinkButton href="/admin/posts/new"><PenSquare className="h-4 w-4" /> New post</LinkButton>}
      />
      <div className="mb-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1 w-fit">
          {tabs.map((t) => (
            <Link
              key={t.label}
              href={t.value ? `/admin/posts?status=${t.value}` : "/admin/posts"}
              className={cn("rounded-md px-3 py-1.5 text-sm font-medium", status === t.value ? "bg-white shadow-sm text-slate-900" : "text-slate-600 hover:text-slate-900")}
            >
              {t.label}
            </Link>
          ))}
        </div>
        <form className="sm:w-72">
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <input name="q" defaultValue={q} placeholder="Search posts…" className={inputCls} />
        </form>
      </div>

      {rows.length ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3 hidden md:table-cell">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 hidden sm:table-cell">Date</th>
                <th className="px-4 py-3 hidden lg:table-cell text-right">Views</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((p) => {
                const scheduled = p.status === "published" && p.publishedAt && p.publishedAt > now;
                return (
                  <tr key={p.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <Link href={`/admin/posts/${p.id}`} className="font-medium text-slate-900 hover:text-teal-700 inline-flex items-center gap-1.5">
                        {p.featured ? <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-label="Featured" /> : null}
                        {p.title}
                      </Link>
                      <p className="text-xs text-slate-400">/blog/{p.slug}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-slate-600">{p.category ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Badge tone={scheduled ? "teal" : p.status === "published" ? "green" : "slate"}>
                        {scheduled ? "scheduled" : p.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell text-slate-500 whitespace-nowrap">{formatDate(p.publishedAt ?? p.updatedAt)}</td>
                    <td className="px-4 py-3 hidden lg:table-cell text-right text-slate-500">{p.views}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link href={`/admin/posts/${p.id}`} className="text-teal-700 font-medium hover:underline">Edit</Link>
                      {p.status === "published" && !scheduled ? (
                        <a href={`/blog/${p.slug}`} target="_blank" className="ml-3 inline-flex text-slate-400 hover:text-slate-700" aria-label="View on site">
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No posts here yet" text="Write your first article to get started." action={<LinkButton href="/admin/posts/new">New post</LinkButton>} />
      )}
    </>
  );
}
