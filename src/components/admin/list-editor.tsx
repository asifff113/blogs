"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Input, Select, Textarea } from "./ui";
import { cn } from "@/lib/utils";

export type FieldDef<T> = {
  key: keyof T & string;
  label: string;
  type?: "text" | "textarea" | "select" | "url" | "custom";
  options?: { value: string; label: string }[];
  placeholder?: string;
  span?: 1 | 2 | 3;
  render?: (value: T, set: (patch: Partial<T>) => void) => React.ReactNode;
};

export function ListEditor<T extends object>({ items, onChange, fields, newItem, addLabel = "Add item", columns = 2, compact = false }: {
  items: T[];
  onChange: (items: T[]) => void;
  fields: FieldDef<T>[];
  newItem: () => T;
  addLabel?: string;
  columns?: 1 | 2 | 3;
  compact?: boolean;
}) {
  const update = (i: number, patch: Partial<T>) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const grid = columns === 3 ? "sm:grid-cols-3" : columns === 2 ? "sm:grid-cols-2" : "";

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className={cn("flex gap-3 rounded-lg border border-slate-200 bg-slate-50/50", compact ? "p-2.5" : "p-3")}>
          <div className={cn("grid flex-1 gap-3 min-w-0", grid)}>
            {fields.map((f) => {
              const value = item[f.key] as unknown as string;
              const span = f.span === 3 ? "sm:col-span-3" : f.span === 2 ? "sm:col-span-2" : "";
              return (
                <label key={f.key} className={cn("block min-w-0", span)}>
                  {!compact ? <span className="block text-xs font-medium text-slate-500 mb-1">{f.label}</span> : <span className="sr-only">{f.label}</span>}
                  {f.type === "custom" && f.render ? (
                    f.render(item, (patch) => update(i, patch))
                  ) : f.type === "textarea" ? (
                    <Textarea rows={3} value={value ?? ""} placeholder={f.placeholder} onChange={(e) => update(i, { [f.key]: e.target.value } as Partial<T>)} />
                  ) : f.type === "select" ? (
                    <Select value={value ?? ""} onChange={(e) => update(i, { [f.key]: e.target.value } as Partial<T>)}>
                      {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </Select>
                  ) : (
                    <Input type={f.type === "url" ? "text" : "text"} value={value ?? ""} placeholder={f.placeholder ?? (compact ? f.label : undefined)} onChange={(e) => update(i, { [f.key]: e.target.value } as Partial<T>)} />
                  )}
                </label>
              );
            })}
          </div>
          <div className="flex flex-col gap-1 shrink-0">
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="p-1.5 rounded text-slate-400 hover:bg-white hover:text-slate-700 disabled:opacity-30" aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="p-1.5 rounded text-slate-400 hover:bg-white hover:text-slate-700 disabled:opacity-30" aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
            <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="p-1.5 rounded text-slate-400 hover:bg-white hover:text-red-600" aria-label="Remove"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, newItem()])}
        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:border-teal-500 hover:text-teal-700"
      >
        <Plus className="h-4 w-4" /> {addLabel}
      </button>
    </div>
  );
}
