import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, pages } from "@/db";
import { PageForm } from "@/components/admin/page-form";

export const metadata = { title: "Edit page" };

export default async function EditPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }>;
}) {
  const { id } = await params;
  const { created } = await searchParams;
  const page = await db.query.pages.findFirst({ where: eq(pages.id, Number(id) || 0) });
  if (!page) notFound();
  return (
    <PageForm
      created={created === "1"}
      initial={{ id: page.id, title: page.title, slug: page.slug, content: page.content, status: page.status, seoDescription: page.seoDescription }}
    />
  );
}
