import { desc } from "drizzle-orm";
import { Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { db, messages } from "@/db";
import { deleteMessage, setMessageRead } from "@/app/admin/actions";
import { Badge, EmptyState, PageHeader, btnCls } from "@/components/admin/ui";
import { formatDate, cn } from "@/lib/utils";

export const metadata = { title: "Messages" };

export default async function MessagesAdmin() {
  const rows = await db.select().from(messages).orderBy(desc(messages.createdAt)).limit(300);
  return (
    <>
      <PageHeader title="Messages" description="Messages sent through the Contact page." />
      {rows.length ? (
        <div className="space-y-3">
          {rows.map((m) => (
            <div key={m.id} className={cn("rounded-xl border bg-white p-4 shadow-sm", m.read ? "border-slate-200" : "border-teal-300")}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm">
                  <span className="font-semibold">{m.name}</span>
                  <span className="text-slate-500"> · {m.email}</span>
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">{formatDate(m.createdAt, { dateStyle: "medium", timeStyle: "short" })}</span>
                  {!m.read ? <Badge tone="teal">new</Badge> : null}
                </div>
              </div>
              {m.subject ? <p className="mt-2 font-medium">{m.subject}</p> : null}
              <p className="mt-1 text-sm text-slate-700 whitespace-pre-line">{m.message}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: " + (m.subject || "Your message"))}`} className={btnCls("primary", "sm")}>
                  <Reply className="h-3.5 w-3.5" /> Reply by email
                </a>
                <form action={setMessageRead.bind(null, m.id, !m.read)}>
                  <button className={btnCls("secondary", "sm")}>
                    {m.read ? <><Mail className="h-3.5 w-3.5" /> Mark unread</> : <><MailOpen className="h-3.5 w-3.5" /> Mark read</>}
                  </button>
                </form>
                <form action={deleteMessage.bind(null, m.id)}>
                  <button className={btnCls("danger", "sm")}><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                </form>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No messages yet" text="When someone uses the contact form, their message appears here." />
      )}
    </>
  );
}
