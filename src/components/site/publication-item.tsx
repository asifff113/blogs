import { ExternalLink, FileText, Quote } from "lucide-react";
import type { Publication } from "@/db/schema";

/** Bold the site owner's name inside an author list. */
function highlightAuthors(authors: string, highlight: string[]) {
  if (!authors) return null;
  const parts = authors.split(/,\s*/);
  return parts.map((a, i) => (
    <span key={i}>
      {highlight.some((h) => h && a.trim().toLowerCase() === h.toLowerCase()) ? (
        <strong className="text-ink font-semibold">{a}</strong>
      ) : (
        a
      )}
      {i < parts.length - 1 ? ", " : ""}
    </span>
  ));
}

export function PublicationItem({ pub, highlight }: { pub: Publication; highlight: string[] }) {
  const link = pub.doi ? `https://doi.org/${pub.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, "")}` : pub.url;
  return (
    <article className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {pub.year ? <span className="font-semibold text-primary">{pub.year}</span> : null}
        <span className="text-muted capitalize">· {pub.type}</span>
        {pub.citations > 0 ? (
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 font-semibold text-primary">
            <Quote className="h-3 w-3" /> {pub.citations} citations
          </span>
        ) : null}
      </div>
      <h3 className="mt-2 text-[1.08rem] font-semibold leading-snug">
        {link ? (
          <a href={link} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{pub.title}</a>
        ) : (
          pub.title
        )}
      </h3>
      {pub.authors ? <p className="mt-1.5 text-sm text-muted">{highlightAuthors(pub.authors, highlight)}</p> : null}
      {pub.venue ? (
        <p className="mt-1 text-sm">
          <em>{pub.venue}</em>
          {pub.details ? <span className="text-muted">, {pub.details}</span> : null}
        </p>
      ) : null}
      {pub.abstract ? (
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-primary font-medium">Abstract</summary>
          <p className="mt-2 text-muted leading-relaxed">{pub.abstract}</p>
        </details>
      ) : null}
      {link || pub.pdfUrl ? (
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          {link ? (
            <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary font-medium hover:underline">
              <ExternalLink className="h-3.5 w-3.5" /> {pub.doi ? "DOI" : "View"}
            </a>
          ) : null}
          {pub.pdfUrl ? (
            <a href={pub.pdfUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary font-medium hover:underline">
              <FileText className="h-3.5 w-3.5" /> PDF
            </a>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
