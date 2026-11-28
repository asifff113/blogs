import type { Metadata } from "next";
import { eq, sql } from "drizzle-orm";
import { db, comments, messages } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { getConfig } from "@/lib/config";
import { AdminSidebar } from "@/components/admin/sidebar";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const [cfg, [c], [m]] = await Promise.all([
    getConfig(),
    db.select({ n: sql<number>`count(*)::int` }).from(comments).where(eq(comments.status, "pending")),
    db.select({ n: sql<number>`count(*)::int` }).from(messages).where(eq(messages.read, false)),
  ]);
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-[Inter,system-ui,sans-serif] antialiased">
      <AdminSidebar siteName={cfg.site.name} userEmail={user.email} counts={{ comments: Number(c.n), messages: Number(m.n) }} />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
