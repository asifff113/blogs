import { asc } from "drizzle-orm";
import { db, users } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { Card, PageHeader } from "@/components/admin/ui";
import { AccountForm, AddAdminForm, RemoveAdminButton } from "@/components/admin/account-forms";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Account" };

export default async function AccountPage() {
  const me = await requireAdmin();
  const all = await db.select({ id: users.id, email: users.email, name: users.name, createdAt: users.createdAt }).from(users).orderBy(asc(users.id));
  return (
    <>
      <PageHeader title="Account" description="Your sign-in details and who else can manage this website." />
      <div className="space-y-6">
        <Card title="Your account">
          <AccountForm name={me.name} email={me.email} />
        </Card>
        <Card title="Administrators" description="Everyone listed here has full access to the admin panel.">
          <ul className="divide-y divide-slate-100 -mt-2 mb-5">
            {all.map((u) => (
              <li key={u.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="text-sm font-medium">{u.name || u.email} {u.id === me.id ? <span className="text-xs text-teal-700">(you)</span> : null}</p>
                  <p className="text-xs text-slate-500">{u.email} · added {formatDate(u.createdAt)}</p>
                </div>
                {u.id !== me.id ? <RemoveAdminButton id={u.id} email={u.email} /> : null}
              </li>
            ))}
          </ul>
          <AddAdminForm />
        </Card>
      </div>
    </>
  );
}
