import { getConfig } from "@/lib/config";
import { PageHeader } from "@/components/admin/ui";
import { AppearanceEditor } from "@/components/admin/appearance-editor";

export const metadata = { title: "Appearance" };

export default async function AppearancePage() {
  const cfg = await getConfig();
  return (
    <>
      <PageHeader title="Appearance" description="Colors, fonts, layout and homepage sections. Changes show in the preview right away. Save to publish them." />
      <AppearanceEditor initial={cfg} />
    </>
  );
}
