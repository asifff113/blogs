import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";
import { getConfig } from "@/lib/config";
import { listPublications } from "@/lib/queries";
import { PageIntro } from "@/components/site/post-card";
import { PublicationsBrowser } from "@/components/site/publications-browser";

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getConfig();
  return { title: cfg.publicationsPage.title, description: cfg.publicationsPage.intro };
}

export default async function PublicationsPage() {
  const [cfg, pubs] = await Promise.all([getConfig(), listPublications()]);
  const totalCitations = pubs.reduce((s, p) => s + p.citations, 0);
  return (
    <>
      <PageIntro title={cfg.publicationsPage.title} intro={cfg.publicationsPage.intro}>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <div><p className="font-heading text-3xl font-semibold text-primary">{pubs.length}</p><p className="text-xs uppercase tracking-wider text-muted font-semibold">Listed works</p></div>
          {cfg.stats.map((s) => (
            <div key={s.label}><p className="font-heading text-3xl font-semibold text-primary">{s.value}</p><p className="text-xs uppercase tracking-wider text-muted font-semibold">{s.label}</p></div>
          ))}
          {!cfg.stats.length && totalCitations ? (
            <div><p className="font-heading text-3xl font-semibold text-primary">{totalCitations}</p><p className="text-xs uppercase tracking-wider text-muted font-semibold">Citations</p></div>
          ) : null}
          {cfg.publicationsPage.scholarUrl ? (
            <a href={cfg.publicationsPage.scholarUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline ml-auto">
              <GraduationCap className="h-4 w-4" /> Google Scholar profile
            </a>
          ) : null}
        </div>
      </PageIntro>
      <div className="container-site mt-10 max-w-5xl">
        {pubs.length ? (
          <PublicationsBrowser pubs={pubs} highlight={cfg.profile.authorAliases} />
        ) : (
          <p className="text-muted">Publications will appear here soon.</p>
        )}
      </div>
    </>
  );
}
