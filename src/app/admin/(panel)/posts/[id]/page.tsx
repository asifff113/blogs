import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db, categories, posts, postTags, tags } from "@/db";
import { PostForm } from "@/components/admin/post-form";

export const metadata = { title: "Edit post" };

export default async function EditPost({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }>;
}) {
  const { id } = await params;
  const { created } = await searchParams;
  const post = await db.query.posts.findFirst({ where: eq(posts.id, Number(id) || 0) });
  if (!post) notFound();
  const [cats, tagRows] = await Promise.all([
    db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.name)),
    db.select({ name: tags.name }).from(postTags).innerJoin(tags, eq(tags.id, postTags.tagId)).where(eq(postTags.postId, post.id)),
  ]);
  return (
    <PostForm
      categories={cats}
      created={created === "1"}
      initial={{
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        content: post.content,
        coverImage: post.coverImage,
        status: post.status,
        publishedAt: post.publishedAt?.toISOString() ?? null,
        featured: post.featured,
        allowComments: post.allowComments,
        categoryId: post.categoryId,
        tags: tagRows.map((t) => t.name).join(", "),
        seoTitle: post.seoTitle,
        seoDescription: post.seoDescription,
      }}
    />
  );
}
