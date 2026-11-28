"use client";

import { useEffect } from "react";
import { Button } from "./ui";

export function SaveBar({ dirty, pending, status, onSave, extra }: {
  dirty: boolean;
  pending: boolean;
  status: { ok: boolean; message: string } | null;
  onSave: () => void;
  extra?: React.ReactNode;
}) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return (
    <div className="sticky bottom-4 z-20 mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur">
      <Button onClick={onSave} disabled={pending || !dirty}>{pending ? "Saving…" : "Save changes"}</Button>
      {status ? (
        <span className={status.ok ? "text-sm text-emerald-700" : "text-sm text-red-600"} role="status">{status.message}</span>
      ) : dirty ? (
        <span className="text-sm text-amber-700">You have unsaved changes</span>
      ) : (
        <span className="text-sm text-slate-400">All changes saved</span>
      )}
      <span className="ml-auto flex gap-2">{extra}</span>
    </div>
  );
}
