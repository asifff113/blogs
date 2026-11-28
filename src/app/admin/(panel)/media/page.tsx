import { desc } from "drizzle-orm";
import { db, media } from "@/db";
import { PageHeader } from "@/components/admin/ui";
import { MediaGrid } from "@/components/admin/media-grid";

export const metadata = { title: "Media library" };

export default async function MediaAdmin() {
  const rows = await db.select().from(media).orderBy(desc(media.createdAt)).limit(500);
  return (
    <>
      <PageHeader title="Media library" description="Every image and PDF you upload. Copy a link to use it anywhere on the site." />
      <MediaGrid items={rows.map((m) => ({ id: m.id, url: m.url, filename: m.filename, mimeType: m.mimeType, size: m.size }))} />
    </>
  );
}
