import { desc } from "drizzle-orm";
import { db, subscribers } from "@/db";
import { getCurrentUser } from "@/lib/auth";

function csvCell(v: string) {
  const safe = /^[=+\-@]/.test(v) ? `'${v}` : v; // avoid spreadsheet formula injection
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET() {
  if (!(await getCurrentUser())) return new Response("Unauthorized", { status: 401 });
  const rows = await db.select().from(subscribers).orderBy(desc(subscribers.createdAt));
  const csv = ["email,name,subscribed_at", ...rows.map((r) => [csvCell(r.email), csvCell(r.name), csvCell(r.createdAt.toISOString())].join(","))].join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
