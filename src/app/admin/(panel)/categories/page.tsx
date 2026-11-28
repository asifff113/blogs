import { asc, eq, sql } from "drizzle-orm";
import { db, categories, posts, tags, postTags } from "@/db";
import { Card, PageHeader } from "@/components/admin/ui";
import { CategoryManager, TagManager } from "@/components/admin/taxonomy";

export const metadata = { title: "Categories and tags" };

export default async function CategoriesAdmin() {
  const [cats, tagRows] = await Promise.all([
    db
      .select({ id: categories.id, name: categories.name, slug: categories.slug, description: categories.description, count: sql<number>`count(${posts.id})::int` })
      .from(categories).leftJoin(posts, eq(posts.categoryId, categories.id)).groupBy(categories.id).orderBy(asc(categories.name)),
    db
      .select({ id: tags.id, name: tags.name, slug: tags.slug, count: sql<number>`count(${postTags.postId})::int` })
      .from(tags).leftJoin(postTags, eq(postTags.tagId, tags.id)).groupBy(tags.id).orderBy(asc(tags.name)),
  ]);
  return (
    <>
      <PageHeader title="Categories and tags" description="Organise posts so readers can browse by topic." />
      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div>
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Categories</h2>
          <CategoryManager cats={cats.map((c) => ({ ...c, count: Number(c.count) }))} />
        </div>
        <Card title="Tags" description="Click the pencil to rename a tag.">
          <TagManager tags={tagRows.map((t) => ({ ...t, count: Number(t.count) }))} />
        </Card>
      </div>
    </>
  );
}
