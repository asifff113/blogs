"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Trash2 } from "lucide-react";
import { deletePost, savePost } from "@/app/admin/actions";
import { RichEditor } from "./rich-editor";
import { ImageField } from "./upload";
import { Button, Card, Field, Input, Select, Textarea, Toggle } from "./ui";
import { slugify } from "@/lib/utils";

export type PostFormData = {
  id?: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  status: string;
  publishedAt: string | null; // ISO
  featured: boolean;
  allowComments: boolean;
  categoryId: number | null;
  tags: string;
  seoTitle: string;
  seoDescription: string;
};

function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

export function PostForm({ initial, categories, created }: {
  initial: PostFormData; categories: { id: number; name: string }[]; created?: boolean;
}) {
  const [state, action, pending] = useActionState(savePost, created ? { ok: true, message: "Post created." } : null);
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [content, setContent] = useState(initial.content);
  const [cover, setCover] = useState(initial.coverImage);
  const [status, setStatus] = useState(initial.status);
  const [when, setWhen] = useState(toLocalInput(initial.publishedAt));
  const [featured, setFeatured] = useState(initial.featured);
  const [allowComments, setAllowComments] = useState(initial.allowComments);
  const [excerpt, setExcerpt] = useState(initial.excerpt);
  const [seoTitle, setSeoTitle] = useState(initial.seoTitle);
  const [seoDescription, setSeoDescription] = useState(initial.seoDescription);

  const isoWhen = when ? new Date(when).toISOString() : "";
  const scheduled = Boolean(when) && new Date(when) > new Date();
  void status;

  return (
    <form action={action}>
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <input type="hidden" name="content" value={content} />
      <input type="hidden" name="publishedAt" value={isoWhen} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/posts" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
          <ArrowLeft className="h-4 w-4" /> All posts
        </Link>
        <div className="flex items-center gap-2">
          {state ? <span className={state.ok ? "text-sm text-emerald-700" : "text-sm text-red-600"} role="status">{state.message}</span> : null}
          {initial.id && initial.status === "published" ? (
            <a href={`/blog/${initial.slug}`} target="_blank" className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">
              <ExternalLink className="h-4 w-4" /> View
            </a>
          ) : null}
          <Button type="submit" name="status" value="draft" variant="secondary" disabled={pending} onClick={() => setStatus("draft")}>
            Save draft
          </Button>
          <Button type="submit" name="status" value="published" disabled={pending} onClick={() => setStatus("published")}>
            {pending ? "Saving…" : scheduled ? "Schedule" : initial.status === "published" ? "Update" : "Publish"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5 min-w-0">
          <input
            name="title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
            placeholder="Post title"
            required
            className="w-full bg-transparent text-3xl font-semibold text-slate-900 placeholder:text-slate-300 outline-none"
          />
          <div className="flex items-center gap-1 text-sm text-slate-500">
            <span>/blog/</span>
            <input
              name="slug"
              value={slug}
              onChange={(e) => {
                setSlug(slugify(e.target.value));
                setSlugTouched(true);
              }}
              className="flex-1 bg-transparent border-b border-dashed border-slate-300 focus:border-teal-600 outline-none py-0.5"
              aria-label="URL slug"
            />
          </div>
          <RichEditor value={initial.content} onChange={setContent} placeholder="Write your article… You can paste or drag images in." />
          <Card title="Excerpt" description="A short summary shown on cards and in search results. Leave empty to use the first lines of the post.">
            <Textarea name="excerpt" rows={3} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} maxLength={500} />
          </Card>
          <Card title="Search engine (SEO)" description="Optional. Override the title and description that Google shows.">
            <div className="space-y-4">
              <Field label="SEO title" hint={`${seoTitle.length}/60 characters`}>
                <Input name="seoTitle" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder={title} />
              </Field>
              <Field label="SEO description" hint={`${seoDescription.length}/160 characters`}>
                <Textarea name="seoDescription" rows={2} value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} placeholder={excerpt} />
              </Field>
            </div>
          </Card>
        </div>

        <aside className="space-y-5">
          <Card title="Publishing">
            <div className="space-y-4">
              <div className="text-sm">
                <span className="text-slate-500">Status: </span>
                <span className="font-medium">{initial.id ? (initial.status === "published" ? "Published" : "Draft") : "New"}</span>
              </div>
              <Field label="Publish date" hint="Set a future date to schedule the post.">
                <Input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
              </Field>
              <div className="divide-y divide-slate-100">
                <Toggle name="featured" checked={featured} onChange={setFeatured} label="Featured post" description="Highlighted on the homepage." />
                <Toggle name="allowComments" checked={allowComments} onChange={setAllowComments} label="Allow comments" />
              </div>
            </div>
          </Card>
          <Card title="Category and tags">
            <div className="space-y-4">
              <Field label="Category">
                <Select name="categoryId" defaultValue={initial.categoryId ?? ""}>
                  <option value="">No category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
              </Field>
              <Field label="Tags" hint="Separate with commas.">
                <Input name="tags" defaultValue={initial.tags} placeholder="genomics, covid-19" />
              </Field>
              <Link href="/admin/categories" className="text-xs font-medium text-teal-700">Manage categories</Link>
            </div>
          </Card>
          <Card title="Cover image">
            <ImageField name="coverImage" value={cover} onChange={setCover} />
          </Card>
          {initial.id ? (
            <Button
              type="button"
              variant="danger"
              className="w-full"
              onClick={async () => {
                if (confirm("Delete this post permanently? This can't be undone.")) await deletePost(initial.id!);
              }}
            >
              <Trash2 className="h-4 w-4" /> Delete post
            </Button>
          ) : null}
        </aside>
      </div>
    </form>
  );
}
