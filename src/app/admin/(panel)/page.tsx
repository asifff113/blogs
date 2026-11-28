import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { BookMarked, Eye, Inbox, Mail, MessageSquare, Newspaper, Palette, PenSquare, Settings } from "lucide-react";
import { db, posts, comments, subscribers, messages, publications } from "@/db";
import { Badge, Card, LinkButton, PageHeader } from "@/components/admin/ui";
import { formatDate } from "@/lib/utils";

export default async function Dashboard() {
  const count = (q: Promise<{ n: number }[]>) => q.then((r) => Number(r[0]?.n ?? 0));
  const n = sql<number>`count(*)::int`;
  const [published, drafts, pending, subs, unread, pubs, views, recent, recentComments] = await Promise.all([
    count(db.select({ n }).from(posts).where(eq(posts.status, "published"))),
    count(db.select({ n }).from(posts).where(eq(posts.status, "draft"))),
    count(db.select({ n }).from(comments).where(eq(comments.status, "pending"))),
    count(db.select({ n }).from(subscribers)),
    count(db.select({ n }).from(messages).where(eq(messages.read, false))),
    count(db.select({ n }).from(publications)),
    count(db.select({ n: sql<number>`coalesce(sum(${posts.views}),0)::int` }).from(posts)),
    db.select({ id: posts.id, title: posts.title, status: posts.status, updatedAt: posts.updatedAt, views: posts.views }).from(posts).orderBy(desc(posts.updatedAt)).limit(6),
    db.select({ id: comments.id, name: comments.name, content: comments.content, status: comments.status, createdAt: comments.createdAt, postTitle: posts.title })
      .from(comments).innerJoin(posts, eq(posts.id, comments.postId)).orderBy(desc(comments.createdAt)).limit(5),
  ]);

  const stats = [
    { label: "Published posts", value: published, icon: Newspaper, href: "/admin/posts" },
    { label: "Drafts", value: drafts, icon: PenSquare, href: "/admin/posts?status=draft" },
    { label: "Total views", value: views, icon: Eye, href: "/admin/posts" },
    { label: "Pending comments", value: pending, icon: MessageSquare, href: "/admin/comments", warn: pending > 0 },
    { label: "Subscribers", value: subs, icon: Mail, href: "/admin/subscribers" },
    { label: "Unread messages", value: unread, icon: Inbox, href: "/admin/messages", warn: unread > 0 },
    { label: "Publications", value: pubs, icon: BookMarked, href: "/admin/publications" },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="An overview of your website."
        actions={<LinkButton href="/admin/posts/new"><PenSquare className="h-4 w-4" /> Write a post</LinkButton>}
      />
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-teal-300 transition-colors">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">{s.label}</p>
              <s.icon className={s.warn ? "h-4 w-4 text-amber-600" : "h-4 w-4 text-slate-400"} />
            </div>
            <p className="mt-2 text-2xl font-semibold">{s.value.toLocaleString()}</p>
          </Link>
        ))}
        <Link href="/admin/appearance" className="rounded-xl border border-dashed border-teal-300 bg-teal-50/50 p-4 hover:bg-teal-50 transition-colors">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-teal-800">Customize the look</p>
            <Palette className="h-4 w-4 text-teal-700" />
          </div>
          <p className="mt-2 text-sm text-teal-900">Colors, fonts and layout</p>
        </Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Recently edited posts" actions={<Link href="/admin/posts" className="text-xs font-medium text-teal-700">View all</Link>}>
          <ul className="-my-2 divide-y divide-slate-100">
            {recent.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                <Link href={`/admin/posts/${p.id}`} className="min-w-0 text-sm font-medium hover:text-teal-700 truncate">{p.title}</Link>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs text-slate-400">{formatDate(p.updatedAt)}</span>
                  <Badge tone={p.status === "published" ? "green" : "slate"}>{p.status}</Badge>
                </div>
              </li>
            ))}
            {!recent.length ? <li className="py-3 text-sm text-slate-500">No posts yet.</li> : null}
          </ul>
        </Card>
        <Card title="Latest comments" actions={<Link href="/admin/comments" className="text-xs font-medium text-teal-700">Moderate</Link>}>
          <ul className="-my-2 divide-y divide-slate-100">
            {recentComments.map((c) => (
              <li key={c.id} className="py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm"><span className="font-medium">{c.name}</span> <span className="text-slate-400">on</span> <span className="text-slate-600">{c.postTitle}</span></p>
                  <Badge tone={c.status === "approved" ? "green" : c.status === "spam" ? "red" : "amber"}>{c.status}</Badge>
                </div>
                <p className="mt-0.5 text-sm text-slate-500 line-clamp-1">{c.content}</p>
              </li>
            ))}
            {!recentComments.length ? <li className="py-3 text-sm text-slate-500">No comments yet.</li> : null}
          </ul>
        </Card>
      </div>

      <Card title="Quick links" className="mt-6">
        <div className="flex flex-wrap gap-2">
          <LinkButton href="/admin/settings" variant="secondary" size="sm"><Settings className="h-3.5 w-3.5" /> Profile, menu and homepage text</LinkButton>
          <LinkButton href="/admin/appearance" variant="secondary" size="sm"><Palette className="h-3.5 w-3.5" /> Colors and fonts</LinkButton>
          <LinkButton href="/admin/publications/new" variant="secondary" size="sm"><BookMarked className="h-3.5 w-3.5" /> Add a publication</LinkButton>
          <LinkButton href="/admin/pages/new" variant="secondary" size="sm"><Newspaper className="h-3.5 w-3.5" /> Create a page</LinkButton>
        </div>
      </Card>
    </>
  );
}
