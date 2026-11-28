import { PageForm } from "@/components/admin/page-form";

export const metadata = { title: "New page" };

export default function NewPage() {
  return <PageForm initial={{ title: "", slug: "", content: "", status: "draft", seoDescription: "" }} />;
}
