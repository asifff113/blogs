"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  SOCIAL_PLATFORMS, type AwardItem, type EducationItem, type ExperienceItem, type LinkItem, type SiteConfig, type SocialLink, type Stat,
} from "@/lib/site-config";
import { useSettings } from "./use-settings";
import { SaveBar } from "./save-bar";
import { ListEditor } from "./list-editor";
import { RichEditor } from "./rich-editor";
import { ImageField } from "./upload";
import { Card, Field, Input, Select, Textarea, Toggle } from "./ui";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "general", label: "General" },
  { id: "homepage", label: "Homepage" },
  { id: "profile", label: "Profile and CV" },
  { id: "social", label: "Social links" },
  { id: "navigation", label: "Menu and footer" },
  { id: "pages", label: "Page text" },
  { id: "features", label: "Features" },
  { id: "seo", label: "SEO" },
] as const;
type TabId = (typeof TABS)[number]["id"];

function CommaList({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [text, setText] = useState(value.join(", "));
  return (
    <Input
      value={text}
      placeholder={placeholder}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value.split(",").map((s) => s.trim()).filter(Boolean));
      }}
    />
  );
}

export function SettingsEditor({ initial }: { initial: SiteConfig }) {
  const s = useSettings(initial);
  const { cfg, update } = s;
  const params = useSearchParams();
  const router = useRouter();
  const initialTab = (TABS.find((t) => t.id === params.get("tab"))?.id ?? "general") as TabId;
  const [tab, setTab] = useState<TabId>(initialTab);

  const go = (id: TabId) => {
    setTab(id);
    router.replace(`/admin/settings?tab=${id}`, { scroll: false });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
      <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:sticky lg:top-6 self-start">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => go(t.id)}
            className={cn("whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-medium", tab === t.id ? "bg-white shadow-sm text-teal-800 ring-1 ring-slate-200" : "text-slate-600 hover:bg-slate-100")}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <div className="min-w-0 space-y-6">
        {tab === "general" ? (
          <Card title="Site identity">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Site name" className="sm:col-span-2"><Input value={cfg.site.name} onChange={(e) => update((d) => { d.site.name = e.target.value; })} /></Field>
              <Field label="Tagline" hint="Shown under the name in the header." className="sm:col-span-2"><Input value={cfg.site.tagline} onChange={(e) => update((d) => { d.site.tagline = e.target.value; })} /></Field>
              <Field label="Short description" hint="Used in RSS and as a fallback search description." className="sm:col-span-2"><Textarea rows={2} value={cfg.site.description} onChange={(e) => update((d) => { d.site.description = e.target.value; })} /></Field>
              <Field label="Logo image" hint="Square image works best. Leave empty to show the initials below."><ImageField value={cfg.site.logoUrl} onChange={(v) => update((d) => { d.site.logoUrl = v; })} aspect="square" /></Field>
              <Field label="Logo initials" hint="Shown in a circle when there is no logo image."><Input value={cfg.site.logoText} maxLength={4} onChange={(e) => update((d) => { d.site.logoText = e.target.value; })} /></Field>
              <Field label="Favicon (browser tab icon)" hint="PNG, ICO or SVG."><ImageField value={cfg.site.faviconUrl} onChange={(v) => update((d) => { d.site.faviconUrl = v; })} aspect="square" /></Field>
              <Field label="Site language">
                <Select value={cfg.site.language} onChange={(e) => update((d) => { d.site.language = e.target.value; })}>
                  <option value="en">English</option>
                  <option value="bn">বাংলা (Bengali)</option>
                </Select>
              </Field>
            </div>
          </Card>
        ) : null}

        {tab === "homepage" ? (
          <>
            <Card title="Hero banner" description="The large introduction at the top of the homepage. Layout and sections are in Appearance.">
              <div className="grid gap-4">
                <Field label="Small label above the title"><Input value={cfg.hero.eyebrow} onChange={(e) => update((d) => { d.hero.eyebrow = e.target.value; })} /></Field>
                <Field label="Title"><Input value={cfg.hero.title} onChange={(e) => update((d) => { d.hero.title = e.target.value; })} /></Field>
                <Field label="Subtitle"><Textarea rows={3} value={cfg.hero.subtitle} onChange={(e) => update((d) => { d.hero.subtitle = e.target.value; })} /></Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Main button label"><Input value={cfg.hero.primaryCta.label} onChange={(e) => update((d) => { d.hero.primaryCta.label = e.target.value; })} /></Field>
                  <Field label="Main button link"><Input value={cfg.hero.primaryCta.href} onChange={(e) => update((d) => { d.hero.primaryCta.href = e.target.value; })} /></Field>
                  <Field label="Second button label" hint="Leave empty to hide."><Input value={cfg.hero.secondaryCta.label} onChange={(e) => update((d) => { d.hero.secondaryCta.label = e.target.value; })} /></Field>
                  <Field label="Second button link"><Input value={cfg.hero.secondaryCta.href} onChange={(e) => update((d) => { d.hero.secondaryCta.href = e.target.value; })} /></Field>
                </div>
                <Field label="Hero image (optional)" hint="Replaces the profile card. Falls back to your profile photo."><ImageField value={cfg.hero.imageUrl} onChange={(v) => update((d) => { d.hero.imageUrl = v; })} /></Field>
              </div>
            </Card>
            <Card title="Research metrics" description="Numbers shown on the homepage and publications page, such as citations or h-index.">
              <ListEditor<Stat>
                items={cfg.stats}
                onChange={(v) => update((d) => { d.stats = v; })}
                newItem={() => ({ label: "", value: "" })}
                addLabel="Add metric"
                compact
                fields={[{ key: "value", label: "Value", placeholder: "382" }, { key: "label", label: "Label", placeholder: "Citations" }]}
              />
              <Field label="Note under the metrics" className="mt-4"><Input value={cfg.statsNote} onChange={(e) => update((d) => { d.statsNote = e.target.value; })} placeholder="Source: Google Scholar, Nov 2026" /></Field>
            </Card>
            <Card title="Newsletter box">
              <div className="grid gap-4">
                <Field label="Heading"><Input value={cfg.newsletter.title} onChange={(e) => update((d) => { d.newsletter.title = e.target.value; })} /></Field>
                <Field label="Text"><Textarea rows={2} value={cfg.newsletter.text} onChange={(e) => update((d) => { d.newsletter.text = e.target.value; })} /></Field>
                <Field label="Button label"><Input value={cfg.newsletter.buttonLabel} onChange={(e) => update((d) => { d.newsletter.buttonLabel = e.target.value; })} /></Field>
              </div>
            </Card>
          </>
        ) : null}

        {tab === "profile" ? (
          <>
            <Card title="Basic information" description="Used on the About page, the homepage profile card, the author box and the footer.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" className="sm:col-span-2"><Input value={cfg.profile.name} onChange={(e) => update((d) => { d.profile.name = e.target.value; })} /></Field>
                <Field label="Position / title"><Input value={cfg.profile.title} onChange={(e) => update((d) => { d.profile.title = e.target.value; })} /></Field>
                <Field label="Department"><Input value={cfg.profile.department} onChange={(e) => update((d) => { d.profile.department = e.target.value; })} /></Field>
                <Field label="University / organisation"><Input value={cfg.profile.affiliation} onChange={(e) => update((d) => { d.profile.affiliation = e.target.value; })} /></Field>
                <Field label="Office / address"><Input value={cfg.profile.office} onChange={(e) => update((d) => { d.profile.office = e.target.value; })} /></Field>
                <Field label="Public email"><Input type="email" value={cfg.profile.email} onChange={(e) => update((d) => { d.profile.email = e.target.value; })} /></Field>
                <Field label="Phone"><Input value={cfg.profile.phone} onChange={(e) => update((d) => { d.profile.phone = e.target.value; })} /></Field>
                <Field label="Profile photo"><ImageField value={cfg.profile.photoUrl} onChange={(v) => update((d) => { d.profile.photoUrl = v; })} aspect="square" /></Field>
                <Field label="CV (PDF)" hint="Adds a Download CV button to the About page."><ImageField value={cfg.profile.cvUrl} onChange={(v) => update((d) => { d.profile.cvUrl = v; })} accept="application/pdf" aspect="none" label="Upload PDF" /></Field>
              </div>
            </Card>
            <Card title="Biography">
              <div className="space-y-4">
                <Field label="Short bio" hint="One or two sentences. Used in the author box and homepage."><Textarea rows={2} value={cfg.profile.shortBio} onChange={(e) => update((d) => { d.profile.shortBio = e.target.value; })} /></Field>
                <div>
                  <p className="text-sm font-medium text-slate-700 mb-1.5">Full biography (About page)</p>
                  <RichEditor value={cfg.profile.bio} onChange={(v) => update((d) => { d.profile.bio = v; })} minHeight={220} />
                </div>
                <Field label="Research interests" hint="Separate with commas."><CommaList value={cfg.profile.interests} onChange={(v) => update((d) => { d.profile.interests = v; })} /></Field>
                <Field label="Your name as it appears in author lists" hint="Separate with commas. These are shown in bold on the publications list."><CommaList value={cfg.profile.authorAliases} onChange={(v) => update((d) => { d.profile.authorAliases = v; })} /></Field>
              </div>
            </Card>
            <Card title="Experience">
              <ListEditor<ExperienceItem>
                items={cfg.profile.experience}
                onChange={(v) => update((d) => { d.profile.experience = v; })}
                newItem={() => ({ role: "", organization: "", period: "" })}
                addLabel="Add position"
                columns={3}
                fields={[{ key: "role", label: "Role" }, { key: "organization", label: "Organisation" }, { key: "period", label: "Period", placeholder: "2020 – Present" }]}
              />
            </Card>
            <Card title="Education">
              <ListEditor<EducationItem>
                items={cfg.profile.education}
                onChange={(v) => update((d) => { d.profile.education = v; })}
                newItem={() => ({ degree: "", institution: "", year: "" })}
                addLabel="Add degree"
                columns={3}
                fields={[{ key: "degree", label: "Degree", placeholder: "PhD in Immunology" }, { key: "institution", label: "Institution" }, { key: "year", label: "Year" }]}
              />
            </Card>
            <Card title="Awards and honours">
              <ListEditor<AwardItem>
                items={cfg.profile.awards}
                onChange={(v) => update((d) => { d.profile.awards = v; })}
                newItem={() => ({ title: "", year: "" })}
                addLabel="Add award"
                fields={[{ key: "title", label: "Award" }, { key: "year", label: "Year" }]}
              />
            </Card>
          </>
        ) : null}

        {tab === "social" ? (
          <Card title="Social and academic profiles" description="Shown as icons in the footer, the homepage profile card, and the About and Contact pages.">
            <ListEditor<SocialLink>
              items={cfg.social}
              onChange={(v) => update((d) => { d.social = v; })}
              newItem={() => ({ platform: "orcid", url: "" })}
              addLabel="Add profile link"
              compact
              fields={[
                { key: "platform", label: "Platform", type: "select", options: SOCIAL_PLATFORMS },
                { key: "url", label: "URL", placeholder: "https://…" },
              ]}
            />
          </Card>
        ) : null}

        {tab === "navigation" ? (
          <>
            <Card title="Main menu" description="Links in the header. Use paths like /blog or full URLs. Custom pages live at /page-slug.">
              <ListEditor<LinkItem>
                items={cfg.nav}
                onChange={(v) => update((d) => { d.nav = v; })}
                newItem={() => ({ label: "", href: "/" })}
                addLabel="Add menu link"
                compact
                fields={[{ key: "label", label: "Label" }, { key: "href", label: "Link" }]}
              />
            </Card>
            <Card title="Footer">
              <div className="space-y-4">
                <Field label="Footer text" hint="Use {year} for the current year."><Input value={cfg.footer.text} onChange={(e) => update((d) => { d.footer.text = e.target.value; })} /></Field>
                <Toggle checked={cfg.footer.showSocial} onChange={(v) => update((d) => { d.footer.showSocial = v; })} label="Show social icons in the footer" />
                <div>
                  <p className="text-sm font-medium text-slate-700 mb-2">Extra footer links</p>
                  <ListEditor<LinkItem>
                    items={cfg.footer.links}
                    onChange={(v) => update((d) => { d.footer.links = v; })}
                    newItem={() => ({ label: "", href: "" })}
                    addLabel="Add footer link"
                    compact
                    fields={[{ key: "label", label: "Label" }, { key: "href", label: "Link" }]}
                  />
                </div>
              </div>
            </Card>
          </>
        ) : null}

        {tab === "pages" ? (
          <>
            <Card title="Blog page">
              <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
                <Field label="Title"><Input value={cfg.blog.title} onChange={(e) => update((d) => { d.blog.title = e.target.value; })} /></Field>
                <Field label="Posts per page"><Input type="number" min={3} max={48} value={cfg.blog.postsPerPage} onChange={(e) => update((d) => { d.blog.postsPerPage = Number(e.target.value); })} /></Field>
                <Field label="Introduction" className="sm:col-span-2"><Textarea rows={2} value={cfg.blog.intro} onChange={(e) => update((d) => { d.blog.intro = e.target.value; })} /></Field>
              </div>
            </Card>
            <Card title="Publications page">
              <div className="grid gap-4">
                <Field label="Title"><Input value={cfg.publicationsPage.title} onChange={(e) => update((d) => { d.publicationsPage.title = e.target.value; })} /></Field>
                <Field label="Introduction"><Textarea rows={2} value={cfg.publicationsPage.intro} onChange={(e) => update((d) => { d.publicationsPage.intro = e.target.value; })} /></Field>
                <Field label="Google Scholar profile link" hint="Leave empty to hide the button."><Input value={cfg.publicationsPage.scholarUrl} onChange={(e) => update((d) => { d.publicationsPage.scholarUrl = e.target.value; })} /></Field>
              </div>
            </Card>
            <Card title="Research page">
              <div className="grid gap-4">
                <Field label="Title"><Input value={cfg.researchPage.title} onChange={(e) => update((d) => { d.researchPage.title = e.target.value; })} /></Field>
                <Field label="Introduction"><Textarea rows={2} value={cfg.researchPage.intro} onChange={(e) => update((d) => { d.researchPage.intro = e.target.value; })} /></Field>
              </div>
            </Card>
            <Card title="Contact page">
              <div className="grid gap-4">
                <Field label="Title"><Input value={cfg.contactPage.title} onChange={(e) => update((d) => { d.contactPage.title = e.target.value; })} /></Field>
                <Field label="Introduction"><Textarea rows={2} value={cfg.contactPage.intro} onChange={(e) => update((d) => { d.contactPage.intro = e.target.value; })} /></Field>
              </div>
            </Card>
          </>
        ) : null}

        {tab === "features" ? (
          <Card title="Features" description="Turn parts of the website on or off.">
            <div className="divide-y divide-slate-100">
              {(
                [
                  ["comments", "Reader comments", "Let readers comment on posts."],
                  ["moderateComments", "Approve comments first", "New comments wait for your approval before appearing."],
                  ["newsletter", "Newsletter signup", "Collect email subscribers."],
                  ["contactForm", "Contact form", "Show a form on the Contact page."],
                  ["search", "Search", "Search box on the blog and in the header."],
                  ["readingTime", "Reading time", "Show “5 min read” on posts."],
                  ["shareButtons", "Share buttons", "Share links under each post."],
                  ["relatedPosts", "Related posts", "Suggest similar posts after each article."],
                  ["authorBox", "Author box", "Show your short bio after each post."],
                  ["rss", "RSS feed", "Publish a feed at /rss.xml for feed readers."],
                ] as const
              ).map(([key, label, desc]) => (
                <Toggle key={key} checked={cfg.features[key]} onChange={(v) => update((d) => { d.features[key] = v; })} label={label} description={desc} />
              ))}
            </div>
          </Card>
        ) : null}

        {tab === "seo" ? (
          <Card title="Search engines and sharing">
            <div className="grid gap-4">
              <Field label="Page title format" hint="%s is replaced by the page title."><Input value={cfg.seo.titleTemplate} onChange={(e) => update((d) => { d.seo.titleTemplate = e.target.value; })} /></Field>
              <Field label="Default description" hint="About 160 characters."><Textarea rows={3} value={cfg.seo.description} onChange={(e) => update((d) => { d.seo.description = e.target.value; })} /></Field>
              <Field label="Keywords"><Input value={cfg.seo.keywords} onChange={(e) => update((d) => { d.seo.keywords = e.target.value; })} /></Field>
              <Field label="Default share image" hint="Shown when links are shared on social media (1200×630 recommended)."><ImageField value={cfg.seo.ogImage} onChange={(v) => update((d) => { d.seo.ogImage = v; })} /></Field>
            </div>
          </Card>
        ) : null}

        <SaveBar dirty={s.dirty} pending={s.pending} status={s.status} onSave={s.save} />
      </div>
    </div>
  );
}
