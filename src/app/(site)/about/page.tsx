import type { Metadata } from "next";
import Link from "next/link";
import { Award, Briefcase, Download, GraduationCap, Mail, MapPin, Phone } from "lucide-react";
import { getConfig } from "@/lib/config";
import { SocialLinks } from "@/components/site/footer";

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getConfig();
  return { title: "About", description: cfg.profile.shortBio };
}

function Timeline({ icon: Icon, title, items }: {
  icon: typeof GraduationCap; title: string; items: { main: string; sub: string; when: string }[];
}) {
  if (!items.length) return null;
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-semibold flex items-center gap-2"><Icon className="h-5 w-5 text-primary" /> {title}</h2>
      <ol className="mt-5 border-l-2 border-line ml-2 space-y-6">
        {items.map((it, i) => (
          <li key={i} className="relative pl-6">
            <span className="absolute -left-[7px] top-2 h-3 w-3 rounded-full bg-primary ring-4 ring-bg" />
            <p className="font-semibold">{it.main}</p>
            {it.sub ? <p className="text-muted text-[0.95rem]">{it.sub}</p> : null}
            {it.when ? <p className="text-sm text-accent-strong font-medium mt-0.5">{it.when}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default async function AboutPage() {
  const cfg = await getConfig();
  const p = cfg.profile;
  return (
    <>
      <section className="bg-surface border-b border-line">
        <div className="container-site py-14 sm:py-20 grid gap-10 md:grid-cols-[280px_1fr] items-start">
          <div className="card p-6 text-center md:sticky md:top-24">
            {p.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.photoUrl} alt={p.name} className="mx-auto h-44 w-44 rounded-full object-cover" />
            ) : (
              <div className="mx-auto h-36 w-36 rounded-full bg-primary text-on-primary grid place-items-center text-4xl font-heading font-semibold">
                {cfg.site.logoText}
              </div>
            )}
            <p className="mt-5 font-heading text-xl font-semibold">{p.name}</p>
            <p className="text-sm text-muted">{p.title}</p>
            <div className="mt-5 space-y-2 text-sm text-left">
              {p.department || p.affiliation ? (
                <p className="flex gap-2 text-muted"><MapPin className="h-4 w-4 mt-0.5 shrink-0 text-primary" />{[p.department, p.affiliation].filter(Boolean).join(", ")}</p>
              ) : null}
              {p.office ? <p className="flex gap-2 text-muted"><MapPin className="h-4 w-4 mt-0.5 shrink-0 text-primary" />{p.office}</p> : null}
              {p.email ? <p className="flex gap-2 text-muted break-all"><Mail className="h-4 w-4 mt-0.5 shrink-0 text-primary" /><a href={`mailto:${p.email}`} className="hover:text-primary">{p.email}</a></p> : null}
              {p.phone ? <p className="flex gap-2 text-muted"><Phone className="h-4 w-4 mt-0.5 shrink-0 text-primary" />{p.phone}</p> : null}
            </div>
            {cfg.social.length ? <div className="mt-5 flex justify-center"><SocialLinks social={cfg.social} /></div> : null}
            {p.cvUrl ? (
              <a href={p.cvUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6 w-full justify-center">
                <Download className="h-4 w-4" /> Download CV
              </a>
            ) : null}
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-accent-strong">About</p>
            <h1 className="mt-2 text-[2.3rem] sm:text-[2.9rem] font-semibold leading-tight text-primary">{p.name}</h1>
            <p className="mt-2 text-lg text-muted">{[p.title, p.department, p.affiliation].filter(Boolean).join(" · ")}</p>
            <div className="prose prose-lg prose-theme mt-8" dangerouslySetInnerHTML={{ __html: p.bio }} />
            {p.interests.length ? (
              <section className="mt-12">
                <h2 className="text-2xl font-semibold">Research interests</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {p.interests.map((i) => (
                    <span key={i} className="rounded-full bg-primary-soft text-primary px-4 py-1.5 text-sm font-medium">{i}</span>
                  ))}
                </div>
              </section>
            ) : null}
            <Timeline icon={Briefcase} title="Experience" items={p.experience.map((e) => ({ main: e.role, sub: e.organization, when: e.period }))} />
            <Timeline icon={GraduationCap} title="Education" items={p.education.map((e) => ({ main: e.degree, sub: e.institution, when: e.year }))} />
            <Timeline icon={Award} title="Awards and honours" items={p.awards.map((a) => ({ main: a.title, sub: "", when: a.year }))} />
            {cfg.features.contactForm ? (
              <div className="mt-14 card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="font-semibold">Interested in collaborating or joining the lab?</p>
                <Link href="/contact" className="btn btn-primary">Get in touch</Link>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
