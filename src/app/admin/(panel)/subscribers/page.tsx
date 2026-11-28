import { desc } from "drizzle-orm";
import { Download, Trash2 } from "lucide-react";
import { db, subscribers } from "@/db";
import { deleteSubscriber } from "@/app/admin/actions";
import { EmptyState, PageHeader, btnCls } from "@/components/admin/ui";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Subscribers" };

export default async function SubscribersAdmin() {
  const rows = await db.select().from(subscribers).orderBy(desc(subscribers.createdAt));
  return (
    <>
      <PageHeader
        title="Subscribers"
        description={`${rows.length} people signed up for email updates. Export the list to use with Mailchimp, Brevo, Gmail or any mailing tool.`}
        actions={
          // eslint-disable-next-line @next/next/no-html-link-for-pages -- file download route
          <a href="/admin/subscribers/export" className={btnCls("secondary")}>
            <Download className="h-4 w-4" /> Export CSV
          </a>
        }
      />
      {rows.length ? (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
          {rows.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-4 px-4 py-2.5">
              <div>
                <p className="text-sm font-medium">{s.email}</p>
                {s.name ? <p className="text-xs text-slate-500">{s.name}</p> : null}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">{formatDate(s.createdAt)}</span>
                <form action={deleteSubscriber.bind(null, s.id)}>
                  <button className="p-1.5 text-slate-400 hover:text-red-600" aria-label={`Remove ${s.email}`}><Trash2 className="h-4 w-4" /></button>
                </form>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No subscribers yet" text="The signup form appears on the homepage when the newsletter is enabled." />
      )}
    </>
  );
}
