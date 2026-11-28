import "server-only";
import { and, desc, eq, ilike, inArray, lte, ne, or, sql, asc } from "drizzle-orm";
import { db, posts, categories, tags, postTags, users, publications, researchAreas, comments, pages } from "@/db";

export type PostCard = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string;
  publishedAt: Date | null;
  featured: boolean;
  content: string;
  category: { name: string; slug: string; color: string } | null;
};

const publishedWhere = () => and(eq(posts.status, "published"), lte(posts.publishedAt, new Date()));

const cardColumns = {
  id: posts.id,
  title: posts.title,
  slug: posts.slug,
  excerpt: posts.excerpt,
  coverImage: posts.coverImage,
  publishedAt: posts.publishedAt,
  featured: posts.featured,
  content: posts.content,
  categoryName: categories.name,
  categorySlug: categories.slug,
  categoryColor: categories.color,
};

type CardRow = {
  id: number; title: string; slug: string; excerpt: string; coverImage: string;
  publishedAt: Date | null; featured: boolean; content: string;
  categoryName: string | null; categorySlug: string | null; categoryColor: string | null;
};

function toCard(r: CardRow): PostCard {
  return {
    id: r.id, title: r.title, slug: r.slug, excerpt: r.excerpt, coverImage: r.coverImage,
    publishedAt: r.publishedAt, featured: r.featured, content: r.content,
    category: r.categorySlug ? { name: r.categoryName ?? "", slug: r.categorySlug, color: r.categoryColor ?? "" } : null,
  };
}

export async function listPublishedPosts(opts: {
  page?: number; perPage?: number; q?: string; category?: string; tag?: string; excludeId?: number;
} = {}) {
  const perPage = opts.perPage ?? 9;
  const page = Math.max(1, opts.page ?? 1);
  const conds = [publishedWhere()];
  if (opts.q) {
    const like = `%${opts.q}%`;
    conds.push(or(ilike(posts.title, like), ilike(posts.excerpt, like), ilike(posts.content, like))!);
  }
  if (opts.category) conds.push(eq(categories.slug, opts.category));
  if (opts.excludeId) conds.push(ne(posts.id, opts.excludeId));
  if (opts.tag) {
    const tagged = db
      .select({ id: postTags.postId })
      .from(postTags)
      .innerJoin(tags, eq(tags.id, postTags.tagId))
      .where(eq(tags.slug, opts.tag));
    conds.push(inArray(posts.id, tagged));
  }
  const where = and(...conds);
  const [rows, [{ total }]] = await Promise.all([
    db.select(cardColumns).from(posts).leftJoin(categories, eq(categories.id, posts.categoryId))
      .where(where).orderBy(desc(posts.publishedAt)).limit(perPage).offset((page - 1) * perPage),
    db.select({ total: sql<number>`count(*)::int` }).from(posts)
      .leftJoin(categories, eq(categories.id, posts.categoryId)).where(where),
  ]);
  return { posts: rows.map(toCard), total: Number(total), page, pages: Math.max(1, Math.ceil(Number(total) / perPage)) };
}

export async function getFeaturedPost() {
  const rows = await db.select(cardColumns).from(posts).leftJoin(categories, eq(categories.id, posts.categoryId))
    .where(and(publishedWhere(), eq(posts.featured, true))).orderBy(desc(posts.publishedAt)).limit(1);
  return rows[0] ? toCard(rows[0]) : null;
}

export async function getPostBySlug(slug: string) {
  const rows = await db
    .select({ post: posts, category: categories, authorName: users.name })
    .from(posts)
    .leftJoin(categories, eq(categories.id, posts.categoryId))
    .leftJoin(users, eq(users.id, posts.authorId))
    .where(and(eq(posts.slug, slug), publishedWhere()))
    .limit(1);
  if (!rows[0]) return null;
  const postTagRows = await db
    .select({ name: tags.name, slug: tags.slug })
    .from(postTags).innerJoin(tags, eq(tags.id, postTags.tagId))
    .where(eq(postTags.postId, rows[0].post.id));
  return { ...rows[0].post, category: rows[0].category, authorName: rows[0].authorName, tags: postTagRows };
}

export async function getAdjacentPosts(publishedAt: Date | null, id: number) {
  if (!publishedAt) return { prev: null, next: null };
  const base = publishedWhere();
  const [prev] = await db.select({ title: posts.title, slug: posts.slug }).from(posts)
    .where(and(base, sql`${posts.publishedAt} < ${publishedAt}`, ne(posts.id, id))).orderBy(desc(posts.publishedAt)).limit(1);
  const [next] = await db.select({ title: posts.title, slug: posts.slug }).from(posts)
    .where(and(base, sql`${posts.publishedAt} > ${publishedAt}`, ne(posts.id, id))).orderBy(asc(posts.publishedAt)).limit(1);
  return { prev: prev ?? null, next: next ?? null };
}

export async function getRelatedPosts(postId: number, categoryId: number | null, limit = 3) {
  const conds = [publishedWhere(), ne(posts.id, postId)];
  if (categoryId) conds.push(eq(posts.categoryId, categoryId));
  let rows = await db.select(cardColumns).from(posts).leftJoin(categories, eq(categories.id, posts.categoryId))
    .where(and(...conds)).orderBy(desc(posts.publishedAt)).limit(limit);
  if (rows.length < limit && categoryId) {
    const more = await db.select(cardColumns).from(posts).leftJoin(categories, eq(categories.id, posts.categoryId))
      .where(and(publishedWhere(), ne(posts.id, postId))).orderBy(desc(posts.publishedAt)).limit(limit + rows.length);
    const seen = new Set(rows.map((r) => r.id));
    rows = [...rows, ...more.filter((r) => !seen.has(r.id))].slice(0, limit);
  }
  return rows.map(toCard);
}

export async function getApprovedComments(postId: number) {
  return db.select({ id: comments.id, name: comments.name, content: comments.content, createdAt: comments.createdAt })
    .from(comments).where(and(eq(comments.postId, postId), eq(comments.status, "approved"))).orderBy(asc(comments.createdAt));
}

export async function listCategoriesWithCounts() {
  return db
    .select({
      id: categories.id, name: categories.name, slug: categories.slug, description: categories.description,
      count: sql<number>`count(${posts.id}) filter (where ${posts.status} = 'published' and ${posts.publishedAt} <= now())::int`,
    })
    .from(categories).leftJoin(posts, eq(posts.categoryId, categories.id))
    .groupBy(categories.id).orderBy(asc(categories.name));
}

export async function listPopularTags(limit = 20) {
  return db
    .select({ name: tags.name, slug: tags.slug, count: sql<number>`count(${postTags.postId})::int` })
    .from(tags).innerJoin(postTags, eq(postTags.tagId, tags.id))
    .groupBy(tags.id).orderBy(desc(sql`count(${postTags.postId})`)).limit(limit);
}

export async function listPublications() {
  return db.select().from(publications).orderBy(desc(publications.year), desc(publications.citations));
}

export async function listFeaturedPublications(limit: number) {
  const featured = await db.select().from(publications).where(eq(publications.featured, true))
    .orderBy(desc(publications.year), desc(publications.citations)).limit(limit);
  if (featured.length) return featured;
  return db.select().from(publications).orderBy(desc(publications.citations)).limit(limit);
}

export async function listResearchAreas() {
  return db.select().from(researchAreas).orderBy(asc(researchAreas.sortOrder), asc(researchAreas.id));
}

export async function getPublishedPage(slug: string) {
  const [page] = await db.select().from(pages).where(and(eq(pages.slug, slug), eq(pages.status, "published"))).limit(1);
  return page ?? null;
}

export async function listPublishedPageLinks() {
  return db.select({ title: pages.title, slug: pages.slug, updatedAt: pages.updatedAt }).from(pages).where(eq(pages.status, "published"));
}
