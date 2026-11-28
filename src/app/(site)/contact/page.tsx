import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { getConfig } from "@/lib/config";
import { PageIntro } from "@/components/site/post-card";
import { ContactForm } from "@/components/site/forms";
import { SocialLinks } from "@/components/site/footer";

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getConfig();
  return { title: cfg.contactPage.title, description: cfg.contactPage.intro };
}

export default async function ContactPage() {
  const cfg = await getConfig();
  const p = cfg.profile;
  return (
    <>
      <PageIntro title={cfg.contactPage.title} intro={cfg.contactPage.intro} />
      <div className="container-site mt-12 grid gap-10 lg:grid-cols-[1fr_2fr]">
        <aside className="space-y-5">
          <div className="card p-6 space-y-4 text-[0.95rem]">
            <p className="font-heading text-lg font-semibold">{p.name}</p>
            {p.department || p.affiliation ? (
              <p className="flex gap-3 text-muted"><MapPin className="h-5 w-5 shrink-0 text-primary" />{[p.department, p.affiliation, p.office].filter(Boolean).join(", ")}</p>
            ) : null}
            {p.email ? <p className="flex gap-3 text-muted break-all"><Mail className="h-5 w-5 shrink-0 text-primary" /><a href={`mailto:${p.email}`} className="hover:text-primary">{p.email}</a></p> : null}
            {p.phone ? <p className="flex gap-3 text-muted"><Phone className="h-5 w-5 shrink-0 text-primary" />{p.phone}</p> : null}
            {cfg.social.length ? <div className="pt-2"><SocialLinks social={cfg.social} /></div> : null}
          </div>
        </aside>
        <div>{cfg.features.contactForm ? <ContactForm /> : <p className="text-muted">The contact form is currently unavailable.</p>}</div>
      </div>
    </>
  );
}
