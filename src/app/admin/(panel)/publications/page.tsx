import Link from "next/link";
import { desc } from "drizzle-orm";
import { Plus } from "lucide-react";
import { db, publications } from "@/db";
import { Card, EmptyState, LinkButton, PageHeader } from "@/components/admin/ui";
import { BibtexImport, FeaturedStar } from "@/components/admin/publication-form";

export const metadata = { title: "Publications" };

export default async function PublicationsAdmin({ searchParams }: { searchParams: Promise<{ created?: string }> }) {
  const { created } = await searchParams;
  const rows = await db.select().from(publications).orderBy(desc(publications.year), desc(publications.citations));
  return (
    <>
      <PageHeader
        title="Publications"
        description="Manage the list shown on the Publications page. Star an item to feature it on the homepage."
        actions={<LinkButton href="/admin/publications/new"><Plus className="h-4 w-4" /> Add publication</LinkButton>}
      />
      {created ? <p className="mb-4 rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-800">Publication added.</p> : null}
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {rows.length ? (
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
            {rows.map((p) => (
              <div key={p.id} className="flex items-start gap-3 px-4 py-3">
                <FeaturedStar id={p.id} featured={p.featured} />
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/publications/${p.id}`} className="font-medium leading-snug hover:text-teal-700">{p.title}</Link>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">{p.authors}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{[p.venue, p.year, p.citations ? `${p.citations} citations` : ""].filter(Boolean).join(" · ")}</p>
                </div>
                <Link href={`/admin/publications/${p.id}`} className="text-sm font-medium text-teal-700 shrink-0">Edit</Link>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="No publications yet" action={<LinkButton href="/admin/publications/new">Add publication</LinkButton>} />
        )}
        <aside className="space-y-6">
          <Card title="Bulk import" description="Paste BibTeX exported from Google Scholar, Zotero, Mendeley or a journal site.">
            <BibtexImport />
          </Card>
          <Card title="Citation metrics" description="The numbers shown on the homepage are edited in Site settings → Profile.">
            <Link href="/admin/settings?tab=profile" className="text-sm font-medium text-teal-700">Edit metrics</Link>
          </Card>
        </aside>
      </div>
    </>
  );
}
