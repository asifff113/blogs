import { asc } from "drizzle-orm";
import { db, categories } from "@/db";
import { PostForm } from "@/components/admin/post-form";

export const metadata = { title: "New post" };

export default async function NewPost() {
  const cats = await db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.name));
  return (
    <PostForm
      categories={cats}
      initial={{
        title: "", slug: "", excerpt: "", content: "", coverImage: "", status: "draft", publishedAt: null,
        featured: false, allowComments: true, categoryId: null, tags: "", seoTitle: "", seoDescription: "",
      }}
    />
  );
}
