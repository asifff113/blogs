import { Suspense } from "react";
import { getConfig } from "@/lib/config";
import { PageHeader } from "@/components/admin/ui";
import { SettingsEditor } from "@/components/admin/settings-editor";

export const metadata = { title: "Site settings" };

export default async function SettingsPage() {
  const cfg = await getConfig();
  return (
    <>
      <PageHeader title="Site settings" description="Your profile, homepage text, menu, footer, features and SEO." />
      <Suspense>
        <SettingsEditor initial={cfg} />
      </Suspense>
    </>
  );
}
