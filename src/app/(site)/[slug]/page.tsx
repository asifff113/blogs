import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedPage } from "@/lib/queries";
import { PageIntro } from "@/components/site/post-card";
import { excerptFrom } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublishedPage(slug);
  if (!page) return { title: "Not found" };
  return { title: page.title, description: page.seoDescription || excerptFrom(page.content, 160) };
}

/** Custom pages created in Admin → Pages are served at /<slug>. */
export default async function CustomPage({ params }: Props) {
  const { slug } = await params;
  const page = await getPublishedPage(slug);
  if (!page) notFound();
  return (
    <>
      <PageIntro title={page.title} />
      <div className="container-site mt-10 max-w-4xl">
        <div className="prose prose-lg prose-theme" dangerouslySetInnerHTML={{ __html: page.content }} />
      </div>
    </>
  );
}
