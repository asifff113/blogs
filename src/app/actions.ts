"use server";

import { z } from "zod";
import { and, eq, gt, sql } from "drizzle-orm";
import { db, comments, messages, posts, subscribers } from "@/db";
import { getConfig } from "@/lib/config";
import { sanitizePlain } from "@/lib/sanitize";

export type FormState = { ok: boolean; message: string } | null;

const email = z.email("Enter a valid email address.");

/** Hidden "website" field: humans leave it empty, bots usually fill it. */
function isBot(form: FormData) {
  return String(form.get("website") ?? "").length > 0;
}

export async function subscribe(_prev: FormState, form: FormData): Promise<FormState> {
  const cfg = await getConfig();
  if (!cfg.features.newsletter) return { ok: false, message: "The newsletter is not available." };
  if (isBot(form)) return { ok: true, message: "Thanks for subscribing!" };
  const parsed = email.safeParse(String(form.get("email") ?? "").trim().toLowerCase());
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  await db
    .insert(subscribers)
    .values({ email: parsed.data, name: sanitizePlain(String(form.get("name") ?? ""), 120) })
    .onConflictDoNothing();
  return { ok: true, message: "Thanks for subscribing! You'll hear about new posts by email." };
}

const commentSchema = z.object({
  postId: z.coerce.number().int().positive(),
  name: z.string().trim().min(2, "Enter your name.").max(80),
  email: z.union([z.literal(""), email]),
  content: z.string().trim().min(3, "Write a comment first.").max(3000),
});

export async function submitComment(_prev: FormState, form: FormData): Promise<FormState> {
  const cfg = await getConfig();
  if (!cfg.features.comments) return { ok: false, message: "Comments are turned off." };
  if (isBot(form)) return { ok: true, message: "Thanks! Your comment is awaiting moderation." };
  const parsed = commentSchema.safeParse({
    postId: form.get("postId"),
    name: form.get("name"),
    email: String(form.get("email") ?? "").trim(),
    content: form.get("content"),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const post = await db.query.posts.findFirst({ where: eq(posts.id, parsed.data.postId) });
  if (!post || post.status !== "published" || !post.allowComments) {
    return { ok: false, message: "Comments are closed for this post." };
  }
  // Basic flood protection: max 5 comments per email/name per 10 minutes.
  const since = new Date(Date.now() - 10 * 60 * 1000);
  const [{ n }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(comments)
    .where(and(eq(comments.name, parsed.data.name), gt(comments.createdAt, since)));
  if (Number(n) >= 5) return { ok: false, message: "You're commenting too fast. Try again in a few minutes." };

  const status = cfg.features.moderateComments ? "pending" : "approved";
  await db.insert(comments).values({
    postId: post.id,
    name: sanitizePlain(parsed.data.name, 80),
    email: parsed.data.email,
    content: sanitizePlain(parsed.data.content, 3000),
    status,
  });
  return {
    ok: true,
    message: status === "pending" ? "Thanks! Your comment will appear once it's approved." : "Thanks! Your comment has been posted.",
  };
}

const messageSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100),
  email,
  subject: z.string().trim().max(200),
  message: z.string().trim().min(10, "Your message is a little short.").max(5000),
});

export async function sendMessage(_prev: FormState, form: FormData): Promise<FormState> {
  const cfg = await getConfig();
  if (!cfg.features.contactForm) return { ok: false, message: "The contact form is turned off." };
  if (isBot(form)) return { ok: true, message: "Thanks! Your message has been sent." };
  const parsed = messageSchema.safeParse({
    name: form.get("name"),
    email: String(form.get("email") ?? "").trim(),
    subject: form.get("subject") ?? "",
    message: form.get("message"),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  await db.insert(messages).values({
    name: sanitizePlain(parsed.data.name, 100),
    email: parsed.data.email,
    subject: sanitizePlain(parsed.data.subject, 200),
    message: sanitizePlain(parsed.data.message, 5000),
  });
  return { ok: true, message: "Thanks! Your message has been sent. You'll get a reply by email." };
}
