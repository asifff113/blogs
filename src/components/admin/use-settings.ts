"use client";

import { useState, useTransition } from "react";
import { saveSettings } from "@/app/admin/actions";
import type { SiteConfig } from "@/lib/site-config";

/** Local editable copy of the site config with a mutate-style updater and save(). */
export function useSettings(initial: SiteConfig) {
  const [cfg, setCfg] = useState<SiteConfig>(initial);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();

  function update(fn: (draft: SiteConfig) => void) {
    setCfg((prev) => {
      const next = structuredClone(prev);
      fn(next);
      return next;
    });
    setDirty(true);
    setStatus(null);
  }

  function save() {
    start(async () => {
      const res = await saveSettings(cfg);
      setStatus(res);
      if (res.ok) setDirty(false);
    });
  }

  return { cfg, setCfg, update, save, dirty, setDirty, status, pending };
}
