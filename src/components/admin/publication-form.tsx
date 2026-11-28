"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Star, Trash2 } from "lucide-react";
import { deletePublication, importBibtex, savePublication, setPublicationFeatured } from "@/app/admin/actions";
import type { Publication } from "@/db/schema";
import { Button, Card, Field, Input, Select, Textarea, Toggle } from "./ui";
import { ImageField } from "./upload";

export const PUB_TYPES = ["journal", "conference", "book", "chapter", "preprint", "thesis", "patent", "report", "other"];

export function PublicationForm({ pub }: { pub?: Publication }) {
  const [state, action, pending] = useActionState(savePublication, null);
  const [featured, setFeatured] = useState(pub?.featured ?? false);
  const [pdf, setPdf] = useState(pub?.pdfUrl ?? "");
  return (
    <form action={action} className="space-y-5">
      {pub ? <input type="hidden" name="id" value={pub.id} /> : null}
      <div className="flex items-center justify-between">
        <Link href="/admin/publications" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
          <ArrowLeft className="h-4 w-4" /> All publications
        </Link>
        <div className="flex items-center gap-3">
          {state ? <span className={state.ok ? "text-sm text-emerald-700" : "text-sm text-red-600"}>{state.message}</span> : null}
          <Button disabled={pending}>{pending ? "Saving…" : "Save publication"}</Button>
        </div>
      </div>
      <Card>
        <div className="grid gap-4">
          <Field label="Title *"><Textarea name="title" rows={2} defaultValue={pub?.title} required /></Field>
          <Field label="Authors" hint="Comma separated. Your name is highlighted automatically (set name variants in Site settings → Profile).">
            <Input name="authors" defaultValue={pub?.authors} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
            <Field label="Journal / venue"><Input name="venue" defaultValue={pub?.venue} /></Field>
            <Field label="Year"><Input name="year" type="number" min={1900} max={2100} defaultValue={pub?.year ?? ""} /></Field>
            <Field label="Type">
              <Select name="type" defaultValue={pub?.type ?? "journal"}>
                {PUB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </Select>
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <Field label="Volume, issue, pages"><Input name="details" defaultValue={pub?.details} placeholder="11 (1), 24042" /></Field>
            <Field label="Citations"><Input name="citations" type="number" min={0} defaultValue={pub?.citations ?? 0} /></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="DOI" hint="e.g. 10.1038/s41598-021-03245-4"><Input name="doi" defaultValue={pub?.doi} /></Field>
            <Field label="Link (used when there is no DOI)"><Input name="url" type="url" defaultValue={pub?.url} /></Field>
          </div>
          <Field label="PDF (optional)">
            <ImageField name="pdfUrl" value={pdf} onChange={setPdf} accept="application/pdf" aspect="none" label="Upload PDF" />
          </Field>
          <Field label="Abstract (optional)"><Textarea name="abstract" rows={5} defaultValue={pub?.abstract} /></Field>
          <Toggle name="featured" checked={featured} onChange={setFeatured} label="Featured" description="Show on the homepage and research page." />
        </div>
      </Card>
      {pub ? (
        <Button
          type="button"
          variant="danger"
          onClick={async () => {
            if (confirm("Delete this publication?")) await deletePublication(pub.id);
          }}
        >
          <Trash2 className="h-4 w-4" /> Delete
        </Button>
      ) : null}
    </form>
  );
}

export function FeaturedStar({ id, featured }: { id: number; featured: boolean }) {
  const [on, setOn] = useState(featured);
  return (
    <button
      type="button"
      aria-label={on ? "Unfeature" : "Feature"}
      title={on ? "Featured (click to remove)" : "Mark as featured"}
      onClick={async () => {
        setOn(!on);
        await setPublicationFeatured(id, !on);
      }}
      className="p-1"
    >
      <Star className={on ? "h-4 w-4 fill-amber-400 text-amber-400" : "h-4 w-4 text-slate-300 hover:text-amber-400"} />
    </button>
  );
}

export function BibtexImport() {
  const [state, action, pending] = useActionState(importBibtex, null);
  return (
    <form action={action} className="space-y-3">
      <Textarea name="bibtex" rows={6} placeholder="@article{key,&#10;  title={...},&#10;  author={Sarkar, Md Murshed Hasan and ...},&#10;  journal={...},&#10;  year={2024}&#10;}" className="font-mono text-xs" />
      <div className="flex items-center gap-3">
        <Button size="sm" variant="secondary" disabled={pending}>{pending ? "Importing…" : "Import BibTeX"}</Button>
        {state ? <span className={state.ok ? "text-xs text-emerald-700" : "text-xs text-red-600"}>{state.message}</span> : null}
      </div>
    </form>
  );
}
