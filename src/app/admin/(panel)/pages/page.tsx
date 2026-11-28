import Link from "next/link";
import { desc } from "drizzle-orm";
import { FilePlus } from "lucide-react";
import { db, pages } from "@/db";
import { Badge, EmptyState, LinkButton, PageHeader } from "@/components/admin/ui";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Pages" };

export default async function PagesAdmin() {
  const rows = await db.select().from(pages).orderBy(desc(pages.updatedAt));
  return (
    <>
      <PageHeader
        title="Pages"
        description="Create extra pages such as Teaching, Lab members, Students or Media. They appear at yoursite.com/page-name."
        actions={<LinkButton href="/admin/pages/new"><FilePlus className="h-4 w-4" /> New page</LinkButton>}
      />
      <div className="mb-6 rounded-xl border border-teal-200 bg-teal-50/60 p-4 text-sm text-teal-900">
        The built-in pages (Home, Blog, Research, Publications, About, Contact) are edited in{" "}
        <Link href="/admin/settings" className="font-semibold underline">Site settings</Link>,{" "}
        <Link href="/admin/research" className="font-semibold underline">Research areas</Link> and{" "}
        <Link href="/admin/publications" className="font-semibold underline">Publications</Link>.
      </div>
      {rows.length ? (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
          {rows.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <div className="min-w-0">
                <Link href={`/admin/pages/${p.id}`} className="font-medium hover:text-teal-700">{p.title}</Link>
                <p className="text-xs text-slate-400">/{p.slug} · updated {formatDate(p.updatedAt)}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge tone={p.status === "published" ? "green" : "slate"}>{p.status}</Badge>
                <Link href={`/admin/pages/${p.id}`} className="text-sm font-medium text-teal-700">Edit</Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No custom pages yet" text="Add a page for teaching, your lab, or anything else." action={<LinkButton href="/admin/pages/new">New page</LinkButton>} />
      )}
    </>
  );
}
