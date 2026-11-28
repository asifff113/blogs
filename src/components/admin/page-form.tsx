"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Trash2 } from "lucide-react";
import { deletePage, savePage } from "@/app/admin/actions";
import { RichEditor } from "./rich-editor";
import { Button, Card, Field, Textarea } from "./ui";
import { slugify } from "@/lib/utils";

export type PageFormData = { id?: number; title: string; slug: string; content: string; status: string; seoDescription: string };

export function PageForm({ initial, created }: { initial: PageFormData; created?: boolean }) {
  const [state, action, pending] = useActionState(savePage, created ? { ok: true, message: "Page created." } : null);
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [touched, setTouched] = useState(Boolean(initial.id));
  const [content, setContent] = useState(initial.content);
  const published = initial.status === "published";

  return (
    <form action={action}>
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <input type="hidden" name="content" value={content} />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/pages" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
          <ArrowLeft className="h-4 w-4" /> All pages
        </Link>
        <div className="flex items-center gap-2">
          {state ? <span className={state.ok ? "text-sm text-emerald-700" : "text-sm text-red-600"}>{state.message}</span> : null}
          {initial.id && published ? (
            <a href={`/${initial.slug}`} target="_blank" className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">
              <ExternalLink className="h-4 w-4" /> View
            </a>
          ) : null}
          <Button type="submit" name="status" value="draft" variant="secondary" disabled={pending}>Save draft</Button>
          <Button type="submit" name="status" value="published" disabled={pending}>{pending ? "Saving…" : "Publish"}</Button>
        </div>
      </div>
      <div className="space-y-5">
        <input
          name="title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!touched) setSlug(slugify(e.target.value));
          }}
          placeholder="Page title"
          required
          className="w-full bg-transparent text-3xl font-semibold text-slate-900 placeholder:text-slate-300 outline-none"
        />
        <div className="flex items-center gap-1 text-sm text-slate-500">
          <span>yoursite.com/</span>
          <input
            name="slug"
            value={slug}
            onChange={(e) => {
              setSlug(slugify(e.target.value));
              setTouched(true);
            }}
            className="flex-1 bg-transparent border-b border-dashed border-slate-300 focus:border-teal-600 outline-none py-0.5"
            aria-label="URL slug"
          />
        </div>
        <RichEditor value={initial.content} onChange={setContent} placeholder="Write the page content…" />
        <Card title="Search engine description">
          <Field label="Meta description" hint="Optional, about 160 characters.">
            <Textarea name="seoDescription" rows={2} defaultValue={initial.seoDescription} />
          </Field>
        </Card>
        <p className="text-sm text-slate-500">
          Tip: to show this page in the top menu, add a link to <code className="rounded bg-slate-100 px-1">/{slug || "your-slug"}</code> in{" "}
          <Link href="/admin/settings?tab=navigation" className="text-teal-700 font-medium">Site settings → Navigation</Link>.
        </p>
        {initial.id ? (
          <Button
            type="button"
            variant="danger"
            onClick={async () => {
              if (confirm("Delete this page permanently? This can't be undone.")) await deletePage(initial.id!);
            }}
          >
            <Trash2 className="h-4 w-4" /> Delete page
          </Button>
        ) : null}
      </div>
    </form>
  );
}
