"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { and, eq, ne, inArray } from "drizzle-orm";
import type { PgTable, PgColumn } from "drizzle-orm/pg-core";
import {
  db, users, posts, pages, categories, tags, postTags, publications, researchAreas, comments, subscribers, messages, media,
} from "@/db";
import { endSession, requireAdmin, startSession } from "@/lib/auth";
import { saveConfig } from "@/lib/config";
import { sanitizeRichText } from "@/lib/sanitize";
import { DEFAULT_CONFIG, deepMerge, type SiteConfig } from "@/lib/site-config";
import { slugify } from "@/lib/utils";

export type ActionResult = { ok: boolean; message: string; id?: number } | null;

const str = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const bool = (form: FormData, key: string) => ["on", "true", "1"].includes(String(form.get(key) ?? ""));

function refresh() {
  revalidatePath("/", "layout");
}

async function uniqueSlug(table: PgTable & { slug: PgColumn; id: PgColumn }, base: string, excludeId?: number) {
  const root = slugify(base) || "untitled";
  let candidate = root;
  for (let i = 2; i < 200; i++) {
    const where = excludeId ? and(eq(table.slug, candidate), ne(table.id, excludeId)) : eq(table.slug, candidate);
    const hit = await db.select({ id: table.id }).from(table).where(where).limit(1);
    if (!hit.length) return candidate;
    candidate = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}

/* ───────────── Auth ───────────── */

const attempts = new Map<string, { n: number; until: number }>();

export async function login(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const email = str(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const rec = attempts.get(email);
  if (rec && rec.until > Date.now() && rec.n >= 5) {
    return { ok: false, message: "Too many attempts. Wait 15 minutes and try again." };
  }
  const user = email ? await db.query.users.findFirst({ where: eq(users.email, email) }) : undefined;
  const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !valid) {
    const n = rec && rec.until > Date.now() ? rec.n + 1 : 1;
    attempts.set(email, { n, until: Date.now() + 15 * 60 * 1000 });
    return { ok: false, message: "Incorrect email or password." };
  }
  attempts.delete(email);
  await startSession(user);
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function updateAccount(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const me = await requireAdmin();
  const user = await db.query.users.findFirst({ where: eq(users.id, me.id) });
  if (!user) return { ok: false, message: "Account not found." };
  const name = str(form, "name");
  const email = str(form, "email").toLowerCase();
  const current = String(form.get("currentPassword") ?? "");
  const next = String(form.get("newPassword") ?? "");
  if (!z.email().safeParse(email).success) return { ok: false, message: "Enter a valid email." };
  const changingSensitive = email !== user.email || next.length > 0;
  if (changingSensitive && !(await bcrypt.compare(current, user.passwordHash))) {
    return { ok: false, message: "Your current password is incorrect." };
  }
  if (next && next.length < 8) return { ok: false, message: "New password must be at least 8 characters." };
  if (email !== user.email) {
    const taken = await db.query.users.findFirst({ where: eq(users.email, email) });
    if (taken) return { ok: false, message: "That email is already in use." };
  }
  await db
    .update(users)
    .set({ name, email, ...(next ? { passwordHash: await bcrypt.hash(next, 12) } : {}) })
    .where(eq(users.id, user.id));
  if (email !== user.email) await startSession({ id: user.id, email });
  return { ok: true, message: next ? "Account and password updated." : "Account updated." };
}

export async function createAdminUser(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  await requireAdmin();
  const email = str(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!z.email().safeParse(email).success) return { ok: false, message: "Enter a valid email." };
  if (password.length < 8) return { ok: false, message: "Password must be at least 8 characters." };
  const taken = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (taken) return { ok: false, message: "That email is already in use." };
  await db.insert(users).values({ email, name: str(form, "name"), passwordHash: await bcrypt.hash(password, 12) });
  revalidatePath("/admin/account");
  return { ok: true, message: `Admin ${email} added.` };
}

export async function deleteAdminUser(id: number) {
  const me = await requireAdmin();
  if (id === me.id) return;
  await db.delete(users).where(eq(users.id, id));
  revalidatePath("/admin/account");
}

/* ───────────── Posts ───────────── */

async function syncTags(postId: number, raw: string) {
  const names = [...new Set(raw.split(",").map((t) => t.trim()).filter(Boolean))].slice(0, 20);
  await db.delete(postTags).where(eq(postTags.postId, postId));
  for (const name of names) {
    const slug = slugify(name);
    if (!slug) continue;
    const [tag] = await db
      .insert(tags)
      .values({ name, slug })
      .onConflictDoUpdate({ target: tags.slug, set: { slug } })
      .returning();
    await db.insert(postTags).values({ postId, tagId: tag.id }).onConflictDoNothing();
  }
}

export async function savePost(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const me = await requireAdmin();
  const id = Number(form.get("id")) || undefined;
  const title = str(form, "title");
  if (!title) return { ok: false, message: "Give the post a title." };
  const existing = id ? await db.query.posts.findFirst({ where: eq(posts.id, id) }) : undefined;
  if (id && !existing) return { ok: false, message: "This post no longer exists." };
  const statusRaw = str(form, "status");
  const status = statusRaw ? (statusRaw === "published" ? "published" : "draft") : (existing?.status ?? "draft");
  const publishedAtRaw = str(form, "publishedAt");
  let publishedAt: Date | null = publishedAtRaw ? new Date(publishedAtRaw) : null;
  if (publishedAt && isNaN(publishedAt.getTime())) publishedAt = null;
  if (status === "published" && !publishedAt) publishedAt = new Date();
  const values = {
    title,
    slug: await uniqueSlug(posts, str(form, "slug") || title, id),
    excerpt: str(form, "excerpt").slice(0, 500),
    content: sanitizeRichText(String(form.get("content") ?? "")),
    coverImage: str(form, "coverImage"),
    status,
    publishedAt,
    featured: bool(form, "featured"),
    allowComments: bool(form, "allowComments"),
    categoryId: Number(form.get("categoryId")) || null,
    seoTitle: str(form, "seoTitle"),
    seoDescription: str(form, "seoDescription"),
    updatedAt: new Date(),
  };
  let postId = id;
  if (id) {
    await db.update(posts).set(values).where(eq(posts.id, id));
  } else {
    const [created] = await db.insert(posts).values({ ...values, authorId: me.id }).returning({ id: posts.id });
    postId = created.id;
  }
  await syncTags(postId!, str(form, "tags"));
  refresh();
  if (!id) redirect(`/admin/posts/${postId}?created=1`);
  return { ok: true, message: status === "published" ? "Post saved and published." : "Draft saved.", id: postId };
}

export async function deletePost(id: number) {
  await requireAdmin();
  await db.delete(posts).where(eq(posts.id, id));
  refresh();
  redirect("/admin/posts");
}

export async function togglePostFeatured(id: number, featured: boolean) {
  await requireAdmin();
  await db.update(posts).set({ featured }).where(eq(posts.id, id));
  refresh();
}

/* ───────────── Pages ───────────── */

const RESERVED = ["blog", "research", "publications", "about", "contact", "admin", "api", "uploads", "rss.xml", "sitemap.xml", "robots.txt"];

export async function savePage(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  await requireAdmin();
  const id = Number(form.get("id")) || undefined;
  const title = str(form, "title");
  if (!title) return { ok: false, message: "Give the page a title." };
  let slug = await uniqueSlug(pages, str(form, "slug") || title, id);
  if (RESERVED.includes(slug)) slug = await uniqueSlug(pages, `${slug}-page`, id);
  const values = {
    title,
    slug,
    content: sanitizeRichText(String(form.get("content") ?? "")),
    status: str(form, "status") === "published" ? "published" : "draft",
    seoDescription: str(form, "seoDescription"),
    updatedAt: new Date(),
  };
  let pageId = id;
  if (id) await db.update(pages).set(values).where(eq(pages.id, id));
  else pageId = (await db.insert(pages).values(values).returning({ id: pages.id }))[0].id;
  refresh();
  if (!id) redirect(`/admin/pages/${pageId}?created=1`);
  return { ok: true, message: "Page saved.", id: pageId };
}

export async function deletePage(id: number) {
  await requireAdmin();
  await db.delete(pages).where(eq(pages.id, id));
  refresh();
  redirect("/admin/pages");
}

/* ───────────── Categories & tags ───────────── */

export async function saveCategory(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  await requireAdmin();
  const id = Number(form.get("id")) || undefined;
  const name = str(form, "name");
  if (!name) return { ok: false, message: "Enter a category name." };
  const values = { name, slug: await uniqueSlug(categories, str(form, "slug") || name, id), description: str(form, "description") };
  if (id) await db.update(categories).set(values).where(eq(categories.id, id));
  else await db.insert(categories).values(values);
  refresh();
  return { ok: true, message: id ? "Category updated." : "Category added." };
}

export async function deleteCategory(id: number) {
  await requireAdmin();
  await db.delete(categories).where(eq(categories.id, id));
  refresh();
}

export async function renameTag(id: number, name: string) {
  await requireAdmin();
  if (!name.trim()) return;
  await db.update(tags).set({ name: name.trim() }).where(eq(tags.id, id));
  refresh();
}

export async function deleteTag(id: number) {
  await requireAdmin();
  await db.delete(tags).where(eq(tags.id, id));
  refresh();
}

/* ───────────── Publications ───────────── */

export async function savePublication(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  await requireAdmin();
  const id = Number(form.get("id")) || undefined;
  const title = str(form, "title");
  if (!title) return { ok: false, message: "Enter the publication title." };
  const values = {
    title,
    authors: str(form, "authors"),
    venue: str(form, "venue"),
    details: str(form, "details"),
    year: Number(form.get("year")) || null,
    type: str(form, "type") || "journal",
    doi: str(form, "doi"),
    url: str(form, "url"),
    pdfUrl: str(form, "pdfUrl"),
    citations: Math.max(0, Number(form.get("citations")) || 0),
    abstract: str(form, "abstract"),
    featured: bool(form, "featured"),
  };
  if (id) await db.update(publications).set(values).where(eq(publications.id, id));
  else await db.insert(publications).values(values);
  refresh();
  if (!id) redirect("/admin/publications?created=1");
  return { ok: true, message: "Publication saved." };
}

export async function deletePublication(id: number) {
  await requireAdmin();
  await db.delete(publications).where(eq(publications.id, id));
  refresh();
  redirect("/admin/publications");
}

export async function setPublicationFeatured(id: number, featured: boolean) {
  await requireAdmin();
  await db.update(publications).set({ featured }).where(eq(publications.id, id));
  refresh();
}

/** Import publications from BibTeX text. Returns number imported. */
export async function importBibtex(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  await requireAdmin();
  const text = String(form.get("bibtex") ?? "");
  const entries = [...text.matchAll(/@(\w+)\s*\{[^,]*,([\s\S]*?)\n\}/g)];
  if (!entries.length) return { ok: false, message: "No BibTeX entries found." };
  const field = (body: string, name: string) => {
    const m = body.match(new RegExp(`\\b${name}\\s*=\\s*[{"]([\\s\\S]*?)[}"]\\s*,?\\s*(\\n|$)`, "i"));
    return m ? m[1].replace(/[{}]/g, "").replace(/\s+/g, " ").trim() : "";
  };
  const typeMap: Record<string, string> = { article: "journal", inproceedings: "conference", conference: "conference", book: "book", incollection: "chapter", inbook: "chapter", phdthesis: "thesis", mastersthesis: "thesis", misc: "other", unpublished: "preprint" };
  let n = 0;
  for (const [, kind, body] of entries) {
    const title = field(body, "title");
    if (!title) continue;
    const authors = field(body, "author")
      .split(/\s+and\s+/i)
      .map((a) => (a.includes(",") ? a.split(",").reverse().join(" ").trim() : a.trim()))
      .join(", ");
    const details = [field(body, "volume"), field(body, "number") && `(${field(body, "number")})`, field(body, "pages")].filter(Boolean).join(" ");
    await db.insert(publications).values({
      title,
      authors,
      venue: field(body, "journal") || field(body, "booktitle") || field(body, "publisher"),
      details,
      year: Number(field(body, "year")) || null,
      type: typeMap[kind.toLowerCase()] ?? "other",
      doi: field(body, "doi"),
      url: field(body, "url"),
    });
    n++;
  }
  refresh();
  return { ok: true, message: `Imported ${n} publication${n === 1 ? "" : "s"}.` };
}

/* ───────────── Research areas ───────────── */

export async function saveResearchAreas(items: { id?: number; title: string; description: string; icon: string }[]) {
  await requireAdmin();
  const keepIds = items.map((i) => i.id).filter((x): x is number => Boolean(x));
  const existing = await db.select({ id: researchAreas.id }).from(researchAreas);
  const remove = existing.map((e) => e.id).filter((x) => !keepIds.includes(x));
  if (remove.length) await db.delete(researchAreas).where(inArray(researchAreas.id, remove));
  for (const [i, item] of items.entries()) {
    const values = { title: item.title.trim() || "Untitled", description: item.description.trim(), icon: item.icon || "microscope", sortOrder: i };
    if (item.id) await db.update(researchAreas).set(values).where(eq(researchAreas.id, item.id));
    else await db.insert(researchAreas).values(values);
  }
  refresh();
  const saved = await db.select().from(researchAreas).orderBy(researchAreas.sortOrder, researchAreas.id);
  return { ok: true, message: "Research areas saved.", items: saved.map((r) => ({ id: r.id, title: r.title, description: r.description, icon: r.icon })) };
}

/* ───────────── Comments, subscribers, messages, media ───────────── */

export async function setCommentStatus(id: number, status: "approved" | "pending" | "spam") {
  await requireAdmin();
  await db.update(comments).set({ status }).where(eq(comments.id, id));
  refresh();
}

export async function deleteComment(id: number) {
  await requireAdmin();
  await db.delete(comments).where(eq(comments.id, id));
  refresh();
}

export async function deleteSubscriber(id: number) {
  await requireAdmin();
  await db.delete(subscribers).where(eq(subscribers.id, id));
  revalidatePath("/admin/subscribers");
}

export async function setMessageRead(id: number, read: boolean) {
  await requireAdmin();
  await db.update(messages).set({ read }).where(eq(messages.id, id));
  revalidatePath("/admin/messages");
}

export async function deleteMessage(id: number) {
  await requireAdmin();
  await db.delete(messages).where(eq(messages.id, id));
  revalidatePath("/admin/messages");
}

export async function deleteMedia(id: number) {
  await requireAdmin();
  await db.delete(media).where(eq(media.id, id));
  revalidatePath("/admin/media");
}

/* ───────────── Settings ───────────── */

export async function saveSettings(next: SiteConfig): Promise<{ ok: boolean; message: string }> {
  await requireAdmin();
  try {
    const merged = deepMerge(DEFAULT_CONFIG, next);
    merged.home.latestCount = Math.min(24, Math.max(1, Number(merged.home.latestCount) || 6));
    merged.home.publicationsCount = Math.min(20, Math.max(1, Number(merged.home.publicationsCount) || 5));
    merged.blog.postsPerPage = Math.min(48, Math.max(3, Number(merged.blog.postsPerPage) || 9));
    merged.profile.bio = sanitizeRichText(merged.profile.bio);
    merged.customCss = merged.customCss.replace(/<\/?style[^>]*>/gi, "");
    await saveConfig(merged);
    refresh();
    return { ok: true, message: "Settings saved." };
  } catch (err) {
    console.error(err);
    return { ok: false, message: "Couldn't save settings. Try again." };
  }
}

export async function resetAppearance(): Promise<{ ok: boolean; message: string }> {
  await requireAdmin();
  const { getConfig } = await import("@/lib/config");
  const current = await getConfig();
  await saveConfig({ ...current, theme: DEFAULT_CONFIG.theme, customCss: "" });
  refresh();
  return { ok: true, message: "Appearance reset to defaults." };
}
