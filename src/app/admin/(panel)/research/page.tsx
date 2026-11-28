import Link from "next/link";
import { asc } from "drizzle-orm";
import { db, researchAreas } from "@/db";
import { PageHeader } from "@/components/admin/ui";
import { ResearchEditor } from "@/components/admin/research-editor";

export const metadata = { title: "Research areas" };

export default async function ResearchAdmin() {
  const rows = await db.select().from(researchAreas).orderBy(asc(researchAreas.sortOrder), asc(researchAreas.id));
  return (
    <>
      <PageHeader
        title="Research areas"
        description="Shown on the Research page and the homepage. Use the arrows to reorder."
      />
      <p className="mb-4 text-sm text-slate-500">
        The Research page title and intro are in <Link href="/admin/settings?tab=pages" className="font-medium text-teal-700">Site settings → Page text</Link>.
      </p>
      <ResearchEditor initial={rows.map((r) => ({ id: r.id, title: r.title, description: r.description, icon: r.icon }))} />
    </>
  );
}
