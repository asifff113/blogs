"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Publication } from "@/db/schema";
import { PublicationItem } from "./publication-item";

export function PublicationsBrowser({ pubs, highlight }: { pubs: Publication[]; highlight: string[] }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [sort, setSort] = useState<"year" | "citations">("year");

  const types = useMemo(() => [...new Set(pubs.map((p) => p.type))].sort(), [pubs]);
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return pubs
      .filter((p) => type === "all" || p.type === type)
      .filter((p) => !needle || `${p.title} ${p.authors} ${p.venue} ${p.year ?? ""}`.toLowerCase().includes(needle))
      .sort((a, b) => (sort === "citations" ? b.citations - a.citations : (b.year ?? 0) - (a.year ?? 0) || b.citations - a.citations));
  }, [pubs, q, type, sort]);

  const groups = useMemo(() => {
    if (sort !== "year") return [["", filtered] as const];
    const map = new Map<string, Publication[]>();
    for (const p of filtered) {
      const key = p.year ? String(p.year) : "Other";
      map.set(key, [...(map.get(key) ?? []), p]);
    }
    return [...map.entries()];
  }, [filtered, sort]);

  return (
    <div>
      <div className="card p-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <label className="relative">
          <span className="sr-only">Search publications</span>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, author, journal…" className="field pl-9" />
        </label>
        <select value={type} onChange={(e) => setType(e.target.value)} className="field sm:w-44" aria-label="Filter by type">
          <option value="all">All types</option>
          {types.map((t) => <option key={t} value={t} className="capitalize">{t}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as "year" | "citations")} className="field sm:w-44" aria-label="Sort">
          <option value="year">Newest first</option>
          <option value="citations">Most cited</option>
        </select>
      </div>
      <p className="mt-4 text-sm text-muted">{filtered.length} of {pubs.length} publications</p>
      <div className="mt-6 space-y-10">
        {groups.map(([year, list]) => (
          <section key={year || "all"}>
            {year ? <h2 className="text-2xl font-semibold text-primary mb-4 sticky top-[72px] bg-bg/95 py-2 z-10">{year}</h2> : null}
            <div className="grid gap-4">
              {list.map((p) => <PublicationItem key={p.id} pub={p} highlight={highlight} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
