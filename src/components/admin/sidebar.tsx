"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookMarked, ExternalLink, FileText, FolderTree, Gauge, Image as ImageIcon, Inbox, LogOut, Mail, Menu,
  MessageSquare, Microscope, Newspaper, Palette, Settings, UserCog, X,
} from "lucide-react";
import { logout } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

type Counts = { comments: number; messages: number };

const groups = [
  {
    label: "Content",
    items: [
      { href: "/admin", label: "Dashboard", icon: Gauge, exact: true },
      { href: "/admin/posts", label: "Posts", icon: Newspaper },
      { href: "/admin/pages", label: "Pages", icon: FileText },
      { href: "/admin/categories", label: "Categories and tags", icon: FolderTree },
      { href: "/admin/publications", label: "Publications", icon: BookMarked },
      { href: "/admin/research", label: "Research areas", icon: Microscope },
      { href: "/admin/media", label: "Media library", icon: ImageIcon },
    ],
  },
  {
    label: "Audience",
    items: [
      { href: "/admin/comments", label: "Comments", icon: MessageSquare, count: "comments" as const },
      { href: "/admin/messages", label: "Messages", icon: Inbox, count: "messages" as const },
      { href: "/admin/subscribers", label: "Subscribers", icon: Mail },
    ],
  },
  {
    label: "Customize",
    items: [
      { href: "/admin/appearance", label: "Appearance", icon: Palette },
      { href: "/admin/settings", label: "Site settings", icon: Settings },
      { href: "/admin/account", label: "Account", icon: UserCog },
    ],
  },
];

export function AdminSidebar({ siteName, userEmail, counts }: { siteName: string; userEmail: string; counts: Counts }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
      {groups.map((g) => (
        <div key={g.label}>
          <p className="px-3 mb-1.5 text-[0.68rem] font-semibold uppercase tracking-wider text-slate-400">{g.label}</p>
          <ul className="space-y-0.5">
            {g.items.map((item) => {
              const active = "exact" in item && item.exact ? pathname === item.href : pathname.startsWith(item.href);
              const n = "count" in item && item.count ? counts[item.count] : 0;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      active ? "bg-teal-50 text-teal-800" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                    )}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {n > 0 ? <span className="rounded-full bg-amber-100 px-1.5 text-[0.7rem] font-semibold text-amber-800">{n}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const footer = (
    <div className="border-t border-slate-200 p-3 space-y-1">
      <a href="/" target="_blank" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">
        <ExternalLink className="h-4 w-4" /> View website
      </a>
      <form action={logout}>
        <button className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </form>
      <p className="px-3 pt-1 text-xs text-slate-400 truncate">{userEmail}</p>
    </div>
  );

  return (
    <>
      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 h-14">
        <span className="font-semibold text-slate-900 truncate">{siteName}</span>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="p-2 -mr-2"><Menu className="h-5 w-5" /></button>
      </div>
      {open ? <div className="lg:hidden fixed inset-0 z-40 bg-slate-900/40" onClick={() => setOpen(false)} /> : null}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 flex flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between gap-2 h-16 px-5 border-b border-slate-200">
          <Link href="/admin" className="min-w-0">
            <span className="block text-sm font-semibold text-slate-900 truncate">{siteName}</span>
            <span className="block text-xs text-slate-500">Admin panel</span>
          </Link>
          <button className="lg:hidden p-1" onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
        </div>
        {nav}
        {footer}
      </aside>
    </>
  );
}
