import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, publications } from "@/db";
import { PageHeader } from "@/components/admin/ui";
import { PublicationForm } from "@/components/admin/publication-form";

export const metadata = { title: "Publication" };

export default async function PublicationEdit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id === "new") {
    return (
      <>
        <PageHeader title="Add publication" />
        <PublicationForm />
      </>
    );
  }
  const pub = await db.query.publications.findFirst({ where: eq(publications.id, Number(id) || 0) });
  if (!pub) notFound();
  return (
    <>
      <PageHeader title="Edit publication" />
      <PublicationForm pub={pub} />
    </>
  );
}
