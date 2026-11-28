"use client";

import { useActionState, useState } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";
import { deleteCategory, deleteTag, renameTag, saveCategory } from "@/app/admin/actions";
import { Button, Field, Input, Textarea } from "./ui";

type Cat = { id: number; name: string; slug: string; description: string; count: number };

function CategoryEditor({ cat, onDone }: { cat?: Cat; onDone?: () => void }) {
  const [state, action, pending] = useActionState(async (prev: Awaited<ReturnType<typeof saveCategory>>, form: FormData) => {
    const res = await saveCategory(prev, form);
    if (res?.ok) onDone?.();
    return res;
  }, null);
  return (
    <form action={action} className="space-y-3" key={cat?.id ?? "new"}>
      {cat ? <input type="hidden" name="id" value={cat.id} /> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Name"><Input name="name" defaultValue={cat?.name} required /></Field>
        <Field label="Slug" hint="Leave empty to generate from the name."><Input name="slug" defaultValue={cat?.slug} /></Field>
      </div>
      <Field label="Description"><Textarea name="description" rows={2} defaultValue={cat?.description} /></Field>
      <div className="flex items-center gap-3">
        <Button disabled={pending} size="sm">{cat ? "Save" : "Add category"}</Button>
        {cat ? <Button type="button" variant="ghost" size="sm" onClick={onDone}>Cancel</Button> : null}
        {state ? <span className={state.ok ? "text-xs text-emerald-700" : "text-xs text-red-600"}>{state.message}</span> : null}
      </div>
    </form>
  );
}

export function CategoryManager({ cats }: { cats: Cat[] }) {
  const [editing, setEditing] = useState<number | null>(null);
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
        {cats.map((c) =>
          editing === c.id ? (
            <div key={c.id} className="p-4 bg-slate-50/60"><CategoryEditor cat={c} onDone={() => setEditing(null)} /></div>
          ) : (
            <div key={c.id} className="flex items-start justify-between gap-4 px-4 py-3">
              <div className="min-w-0">
                <p className="font-medium">{c.name} <span className="text-xs font-normal text-slate-400">/{c.slug} · {c.count} posts</span></p>
                {c.description ? <p className="text-sm text-slate-500">{c.description}</p> : null}
              </div>
              <div className="flex gap-1 shrink-0">
                <Button variant="ghost" size="sm" onClick={() => setEditing(c.id)} aria-label="Edit"><Pencil className="h-3.5 w-3.5" /></Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Delete"
                  onClick={async () => {
                    if (confirm(`Delete category “${c.name}”? Posts in it will become uncategorized.`)) await deleteCategory(c.id);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-600" />
                </Button>
              </div>
            </div>
          ),
        )}
        {!cats.length ? <p className="p-4 text-sm text-slate-500">No categories yet.</p> : null}
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold mb-3">Add a category</h3>
        <CategoryEditor />
      </div>
    </div>
  );
}

export function TagManager({ tags }: { tags: { id: number; name: string; slug: string; count: number }[] }) {
  const [editing, setEditing] = useState<number | null>(null);
  const [value, setValue] = useState("");
  if (!tags.length) return <p className="text-sm text-slate-500">Tags are created automatically when you add them to a post.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((t) =>
        editing === t.id ? (
          <span key={t.id} className="inline-flex items-center gap-1 rounded-full border border-teal-300 bg-white pl-2 pr-1 py-0.5">
            <input value={value} onChange={(e) => setValue(e.target.value)} className="w-28 text-sm outline-none" autoFocus />
            <button onClick={async () => { await renameTag(t.id, value); setEditing(null); }} aria-label="Save" className="p-1 text-emerald-700"><Check className="h-3.5 w-3.5" /></button>
            <button onClick={() => setEditing(null)} aria-label="Cancel" className="p-1 text-slate-500"><X className="h-3.5 w-3.5" /></button>
          </span>
        ) : (
          <span key={t.id} className="group inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white pl-3 pr-1 py-0.5 text-sm">
            #{t.name} <span className="text-xs text-slate-400">{t.count}</span>
            <button onClick={() => { setEditing(t.id); setValue(t.name); }} aria-label={`Rename ${t.name}`} className="p-1 text-slate-400 hover:text-slate-700"><Pencil className="h-3 w-3" /></button>
            <button
              onClick={async () => { if (confirm(`Delete tag #${t.name}?`)) await deleteTag(t.id); }}
              aria-label={`Delete ${t.name}`}
              className="p-1 text-slate-400 hover:text-red-600"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </span>
        ),
      )}
    </div>
  );
}
