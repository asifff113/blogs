import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { Check, ShieldAlert, Trash2, Undo2 } from "lucide-react";
import { db, comments, posts } from "@/db";
import { deleteComment, setCommentStatus } from "@/app/admin/actions";
import { Badge, EmptyState, PageHeader, btnCls } from "@/components/admin/ui";
import { formatDate, cn } from "@/lib/utils";

export const metadata = { title: "Comments" };

export default async function CommentsAdmin({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "pending" } = await searchParams;
  const filter = ["pending", "approved", "spam"].includes(status) ? status : "pending";
  const rows = await db
    .select({ c: comments, postTitle: posts.title, postSlug: posts.slug })
    .from(comments)
    .innerJoin(posts, eq(posts.id, comments.postId))
    .where(eq(comments.status, filter))
    .orderBy(desc(comments.createdAt))
    .limit(200);
  const tabs = ["pending", "approved", "spam"];
  return (
    <>
      <PageHeader
        title="Comments"
        description="Approve reader comments before they appear on your posts. Turn moderation or comments off in Site settings → Features."
      />
      <div className="mb-4 flex gap-1 rounded-lg bg-slate-100 p-1 w-fit">
        {tabs.map((t) => (
          <Link key={t} href={`/admin/comments?status=${t}`} className={cn("rounded-md px-3 py-1.5 text-sm font-medium capitalize", filter === t ? "bg-white shadow-sm" : "text-slate-600")}>
            {t}
          </Link>
        ))}
      </div>
      {rows.length ? (
        <div className="space-y-3">
          {rows.map(({ c, postTitle, postSlug }) => (
            <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm">
                  <span className="font-semibold">{c.name}</span>
                  {c.email ? <span className="text-slate-400"> · {c.email}</span> : null}
                  <span className="text-slate-400"> on </span>
                  <a href={`/blog/${postSlug}#comments`} target="_blank" className="text-teal-700 hover:underline">{postTitle}</a>
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">{formatDate(c.createdAt)}</span>
                  <Badge tone={c.status === "approved" ? "green" : c.status === "spam" ? "red" : "amber"}>{c.status}</Badge>
                </div>
              </div>
              <p className="mt-2 text-sm text-slate-700 whitespace-pre-line">{c.content}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {c.status !== "approved" ? (
                  <form action={setCommentStatus.bind(null, c.id, "approved")}>
                    <button className={btnCls("primary", "sm")}><Check className="h-3.5 w-3.5" /> Approve</button>
                  </form>
                ) : (
                  <form action={setCommentStatus.bind(null, c.id, "pending")}>
                    <button className={btnCls("secondary", "sm")}><Undo2 className="h-3.5 w-3.5" /> Unapprove</button>
                  </form>
                )}
                {c.status !== "spam" ? (
                  <form action={setCommentStatus.bind(null, c.id, "spam")}>
                    <button className={btnCls("secondary", "sm")}><ShieldAlert className="h-3.5 w-3.5" /> Spam</button>
                  </form>
                ) : null}
                <form action={deleteComment.bind(null, c.id)}>
                  <button className={btnCls("danger", "sm")}><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                </form>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title={`No ${filter} comments`} />
      )}
    </>
  );
}
