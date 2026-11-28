"use client";

import { useState, useTransition } from "react";
import { saveResearchAreas } from "@/app/admin/actions";
import { RESEARCH_ICONS } from "@/components/site/icons";
import { ListEditor } from "./list-editor";
import { Button } from "./ui";
import { cn } from "@/lib/utils";

type Area = { id?: number; title: string; description: string; icon: string };

function IconPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1">
      {Object.entries(RESEARCH_ICONS).map(([name, Icon]) => (
        <button
          key={name}
          type="button"
          title={name}
          onClick={() => onChange(name)}
          className={cn("h-8 w-8 grid place-items-center rounded-md border", value === name ? "border-teal-600 bg-teal-50 text-teal-800" : "border-slate-200 bg-white text-slate-500 hover:text-slate-800")}
        >
          <Icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  );
}

export function ResearchEditor({ initial }: { initial: Area[] }) {
  const [items, setItems] = useState(initial);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="space-y-4">
      <ListEditor<Area>
        items={items}
        onChange={(v) => { setItems(v); setMsg(""); }}
        newItem={() => ({ title: "", description: "", icon: "microscope" })}
        addLabel="Add research area"
        columns={1}
        fields={[
          { key: "title", label: "Title" },
          { key: "description", label: "Description", type: "textarea" },
          { key: "icon", label: "Icon", type: "custom", render: (it, set) => <IconPicker value={it.icon} onChange={(icon) => set({ icon })} /> },
        ]}
      />
      <div className="sticky bottom-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur w-fit">
        <Button
          disabled={pending}
          onClick={() =>
            start(async () => {
              const res = await saveResearchAreas(items);
              setItems(res.items);
              setMsg(res.message);
            })
          }
        >
          {pending ? "Saving…" : "Save research areas"}
        </Button>
        {msg ? <span className="text-sm text-emerald-700">{msg}</span> : null}
      </div>
    </div>
  );
}
