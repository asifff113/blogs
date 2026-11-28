"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Search, X } from "lucide-react";
import type { LinkItem } from "@/lib/site-config";
import { cn } from "@/lib/utils";

type Props = {
  name: string;
  tagline: string;
  logoUrl: string;
  logoText: string;
  nav: LinkItem[];
  style: "classic" | "centered" | "minimal";
  sticky: boolean;
  showSearch: boolean;
};

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

export function SiteHeader({ name, tagline, logoUrl, logoText, nav, style, sticky, showSearch }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const brand = (
    <Link href="/" className="flex items-center gap-3 min-w-0" onClick={() => setOpen(false)}>
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt="" className="h-10 w-10 rounded-full object-cover shrink-0" />
      ) : logoText ? (
        <span className="h-10 w-10 shrink-0 rounded-full bg-primary text-on-primary grid place-items-center font-semibold text-sm">
          {logoText}
        </span>
      ) : null}
      <span className="min-w-0">
        <span className="block font-heading font-semibold text-[1.08rem] leading-tight text-primary truncate">{name}</span>
        {style !== "minimal" && tagline ? (
          <span className="hidden sm:block text-xs text-muted truncate">{tagline}</span>
        ) : null}
      </span>
    </Link>
  );

  const links = nav.map((item) => (
    <Link
      key={item.href + item.label}
      href={item.href}
      onClick={() => setOpen(false)}
      className={cn(
        "px-3 py-2 rounded-[var(--r)] text-[0.92rem] font-medium transition-colors",
        isActive(pathname, item.href) ? "text-primary bg-primary-soft" : "text-muted hover:text-ink",
      )}
    >
      {item.label}
    </Link>
  ));

  const searchBtn = showSearch ? (
    <Link
      href="/blog#search"
      aria-label="Search posts"
      className="p-2 rounded-[var(--r)] text-muted hover:text-ink hover:bg-primary-soft"
    >
      <Search className="h-[18px] w-[18px]" />
    </Link>
  ) : null;

  const toggle = (
    <button className="md:hidden p-2 -mr-2 text-ink" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
      {open ? <X /> : <Menu />}
    </button>
  );

  return (
    <header className={cn("z-40 bg-surface/95 backdrop-blur border-b border-line", sticky && "sticky top-0")}>
      {style === "centered" ? (
        <div className="container-site py-4">
          <div className="flex items-center justify-between md:justify-center">
            {brand}
            {toggle}
          </div>
          <nav className="hidden md:flex items-center justify-center gap-1 mt-3">
            {links}
            {searchBtn}
          </nav>
        </div>
      ) : (
        <div className="container-site flex items-center justify-between gap-4 h-[72px]">
          {brand}
          <nav className="hidden md:flex items-center gap-1">
            {links}
            {searchBtn}
          </nav>
          {toggle}
        </div>
      )}
      {open ? (
        <nav className="md:hidden border-t border-line bg-surface">
          <div className="container-site py-3 flex flex-col">
            {links}
            {showSearch ? (
              <Link href="/blog#search" onClick={() => setOpen(false)} className="px-3 py-2 text-muted">
                Search
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
