import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getConfig } from "@/lib/config";
import { listFeaturedPublications, listResearchAreas } from "@/lib/queries";
import { PageIntro } from "@/components/site/post-card";
import { ResearchIcon } from "@/components/site/icons";
import { PublicationItem } from "@/components/site/publication-item";

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getConfig();
  return { title: cfg.researchPage.title, description: cfg.researchPage.intro };
}

export default async function ResearchPage() {
  const [cfg, areas, pubs] = await Promise.all([getConfig(), listResearchAreas(), listFeaturedPublications(4)]);
  return (
    <>
      <PageIntro title={cfg.researchPage.title} intro={cfg.researchPage.intro} />
      <div className="container-site mt-12">
        <div className="grid gap-6 md:grid-cols-2">
          {areas.map((a, i) => (
            <section key={a.id} className="card p-7 flex gap-5">
              <div className="h-12 w-12 shrink-0 rounded-[var(--r)] bg-primary-soft text-primary grid place-items-center">
                <ResearchIcon name={a.icon} className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-accent-strong">{String(i + 1).padStart(2, "0")}</p>
                <h2 className="text-xl font-semibold mt-1">{a.title}</h2>
                <p className="mt-2 text-muted leading-relaxed">{a.description}</p>
              </div>
            </section>
          ))}
        </div>
        {pubs.length ? (
          <section className="mt-16">
            <div className="flex items-end justify-between mb-6">
              <h2 className="text-2xl font-semibold">Key publications</h2>
              <Link href="/publications" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">All publications <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="grid gap-4">
              {pubs.map((p) => <PublicationItem key={p.id} pub={p} highlight={cfg.profile.authorAliases} />)}
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}
