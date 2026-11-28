"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, FileText, Loader2, Trash2, Upload } from "lucide-react";
import { deleteMedia } from "@/app/admin/actions";
import { uploadFile } from "./upload";
import { btnCls } from "./ui";

type Item = { id: number; url: string; filename: string; mimeType: string; size: number };

export function MediaGrid({ items }: { items: Item[] }) {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<number | null>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      for (const f of Array.from(files)) await uploadFile(f);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <div>
      <div
        className="mb-6 rounded-xl border-2 border-dashed border-slate-300 bg-white p-8 text-center"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void onFiles(e.dataTransfer.files);
        }}
      >
        <p className="text-sm text-slate-600">Drag images or PDFs here (up to 4 MB each), or</p>
        <button type="button" onClick={() => ref.current?.click()} className={btnCls("primary") + " mt-3"} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Choose files
        </button>
        <input ref={ref} type="file" multiple accept="image/*,application/pdf" className="hidden" onChange={(e) => onFiles(e.target.files)} />
        {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
      </div>
      <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((m) => (
          <div key={m.id} className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="aspect-[4/3] bg-slate-100 grid place-items-center">
              {m.mimeType.startsWith("image/") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.url} alt={m.filename} className="h-full w-full object-cover" loading="lazy" />
              ) : (
                <FileText className="h-10 w-10 text-slate-400" />
              )}
            </div>
            <div className="p-2.5">
              <p className="truncate text-xs font-medium" title={m.filename}>{m.filename}</p>
              <p className="text-[0.7rem] text-slate-400">{Math.round(m.size / 1024)} KB</p>
              <div className="mt-2 flex gap-1">
                <button
                  type="button"
                  className={btnCls("secondary", "sm") + " flex-1"}
                  onClick={async () => {
                    const full = m.url.startsWith("/") ? window.location.origin + m.url : m.url;
                    await navigator.clipboard.writeText(full);
                    setCopied(m.id);
                    setTimeout(() => setCopied(null), 1500);
                  }}
                >
                  {copied === m.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copied === m.id ? "Copied" : "Copy URL"}
                </button>
                <button
                  type="button"
                  className={btnCls("danger", "sm")}
                  aria-label="Remove from library"
                  onClick={async () => {
                    if (confirm("Remove this file from the library? Posts that use it keep their copy of the link.")) {
                      await deleteMedia(m.id);
                      router.refresh();
                    }
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
