"use client";

import { useState } from "react";
import { Check, Link2, Mail } from "lucide-react";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { label: "X", href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    { label: "in", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { label: "f", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
  ];
  const cls = "h-9 min-w-9 px-2 grid place-items-center rounded-full border border-line text-muted hover:text-primary hover:border-primary text-xs font-bold";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-semibold mr-2">Share</span>
      {links.map((l) => (
        <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={cls} aria-label={`Share on ${l.label}`}>
          {l.label}
        </a>
      ))}
      <a href={`mailto:?subject=${t}&body=${u}`} className={cls} aria-label="Share by email">
        <Mail className="h-4 w-4" />
      </a>
      <button
        type="button"
        className={cls}
        aria-label="Copy link"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {}
        }}
      >
        {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
      </button>
    </div>
  );
}
