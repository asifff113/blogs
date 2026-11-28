/**
 * Shared (client + server) definition of everything the admin panel can
 * customise. Stored as one JSON document in the `settings` table and deep
 * merged with these defaults, so new options never break old data.
 */

export type LinkItem = { label: string; href: string };
export type SocialLink = { platform: string; url: string };
export type Stat = { label: string; value: string };
export type EducationItem = { degree: string; institution: string; year: string };
export type ExperienceItem = { role: string; organization: string; period: string };
export type AwardItem = { title: string; year: string };

export type HomeSectionId =
  | "hero"
  | "stats"
  | "featured"
  | "latest"
  | "research"
  | "publications"
  | "about"
  | "newsletter";

export type HomeSection = { id: HomeSectionId; enabled: boolean; title: string };

export type SiteConfig = {
  site: {
    name: string;
    tagline: string;
    description: string;
    logoUrl: string;
    logoText: string;
    faviconUrl: string;
    language: string;
  };
  theme: {
    colors: {
      background: string;
      surface: string;
      text: string;
      muted: string;
      primary: string;
      primaryText: string;
      accent: string;
      border: string;
    };
    headingFont: string;
    bodyFont: string;
    baseFontSize: number;
    radius: number;
    contentWidth: number;
    headerStyle: "classic" | "centered" | "minimal";
    stickyHeader: boolean;
    cardStyle: "accent-top" | "bordered" | "shadow" | "flat";
    heroStyle: "split" | "centered" | "simple";
    postListStyle: "grid" | "list";
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    imageUrl: string;
    primaryCta: LinkItem;
    secondaryCta: LinkItem;
  };
  profile: {
    name: string;
    title: string;
    department: string;
    affiliation: string;
    email: string;
    phone: string;
    office: string;
    photoUrl: string;
    shortBio: string;
    bio: string; // HTML
    interests: string[];
    education: EducationItem[];
    experience: ExperienceItem[];
    awards: AwardItem[];
    cvUrl: string;
    authorAliases: string[];
  };
  stats: Stat[];
  statsNote: string;
  social: SocialLink[];
  nav: LinkItem[];
  footer: { text: string; showSocial: boolean; links: LinkItem[] };
  home: { sections: HomeSection[]; latestCount: number; publicationsCount: number };
  blog: { title: string; intro: string; postsPerPage: number };
  publicationsPage: { title: string; intro: string; scholarUrl: string };
  researchPage: { title: string; intro: string };
  contactPage: { title: string; intro: string };
  newsletter: { title: string; text: string; buttonLabel: string };
  features: {
    comments: boolean;
    moderateComments: boolean;
    newsletter: boolean;
    contactForm: boolean;
    search: boolean;
    readingTime: boolean;
    shareButtons: boolean;
    relatedPosts: boolean;
    authorBox: boolean;
    rss: boolean;
  };
  seo: { titleTemplate: string; description: string; keywords: string; ogImage: string };
  customCss: string;
};

export const SOCIAL_PLATFORMS: { value: string; label: string }[] = [
  { value: "scholar", label: "Google Scholar" },
  { value: "orcid", label: "ORCID" },
  { value: "researchgate", label: "ResearchGate" },
  { value: "scopus", label: "Scopus" },
  { value: "pubmed", label: "PubMed" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "x", label: "X / Twitter" },
  { value: "facebook", label: "Facebook" },
  { value: "youtube", label: "YouTube" },
  { value: "github", label: "GitHub" },
  { value: "university", label: "University profile" },
  { value: "email", label: "Email" },
  { value: "website", label: "Website" },
];

export type FontOption = { name: string; category: "serif" | "sans" | "display" | "bengali"; weights: string };

export const FONT_OPTIONS: FontOption[] = [
  { name: "Source Serif 4", category: "serif", weights: "400;600;700" },
  { name: "Lora", category: "serif", weights: "400;600;700" },
  { name: "Merriweather", category: "serif", weights: "400;700" },
  { name: "Libre Baskerville", category: "serif", weights: "400;700" },
  { name: "EB Garamond", category: "serif", weights: "400;600;700" },
  { name: "Crimson Pro", category: "serif", weights: "400;600;700" },
  { name: "Playfair Display", category: "display", weights: "400;600;700" },
  { name: "Fraunces", category: "display", weights: "400;600;700" },
  { name: "DM Serif Display", category: "display", weights: "400" },
  { name: "Roboto Slab", category: "serif", weights: "400;600;700" },
  { name: "Inter", category: "sans", weights: "400;500;600;700" },
  { name: "Plus Jakarta Sans", category: "sans", weights: "400;500;600;700" },
  { name: "Source Sans 3", category: "sans", weights: "400;600;700" },
  { name: "IBM Plex Sans", category: "sans", weights: "400;500;600;700" },
  { name: "Open Sans", category: "sans", weights: "400;600;700" },
  { name: "Lato", category: "sans", weights: "400;700" },
  { name: "Nunito Sans", category: "sans", weights: "400;600;700" },
  { name: "Poppins", category: "sans", weights: "400;500;600;700" },
  { name: "Montserrat", category: "sans", weights: "400;500;600;700" },
  { name: "Noto Sans", category: "sans", weights: "400;600;700" },
  { name: "Hind Siliguri", category: "bengali", weights: "400;500;600;700" },
  { name: "Noto Sans Bengali", category: "bengali", weights: "400;600;700" },
  { name: "Noto Serif Bengali", category: "bengali", weights: "400;600;700" },
];

export const PRESET_PALETTES: { name: string; colors: SiteConfig["theme"]["colors"] }[] = [
  {
    name: "Teal lab",
    colors: { background: "#F8FAFB", surface: "#FFFFFF", text: "#1E293B", muted: "#64748B", primary: "#0F766E", primaryText: "#FFFFFF", accent: "#E76F51", border: "#E2E8F0" },
  },
  {
    name: "Navy and ivory",
    colors: { background: "#FBF8F1", surface: "#FFFFFF", text: "#1F2937", muted: "#6B7280", primary: "#1E3A5F", primaryText: "#FFFFFF", accent: "#B08D57", border: "#E7E1D4" },
  },
  {
    name: "Sage and cream",
    colors: { background: "#F7F5EE", surface: "#FFFFFF", text: "#23302A", muted: "#66736B", primary: "#3F6B4F", primaryText: "#FFFFFF", accent: "#C0704A", border: "#E3E0D3" },
  },
  {
    name: "Burgundy and parchment",
    colors: { background: "#FAF6EF", surface: "#FFFFFF", text: "#2B2523", muted: "#75695F", primary: "#7A1F2B", primaryText: "#FFFFFF", accent: "#4A6A8A", border: "#E8DFD0" },
  },
  {
    name: "Ocean blue",
    colors: { background: "#F7F9FC", surface: "#FFFFFF", text: "#16213A", muted: "#5F6B85", primary: "#1D4ED8", primaryText: "#FFFFFF", accent: "#F59E0B", border: "#E1E7F0" },
  },
  {
    name: "Plum and rose",
    colors: { background: "#FBF8FA", surface: "#FFFFFF", text: "#2A1F2D", muted: "#76687A", primary: "#6B2D5C", primaryText: "#FFFFFF", accent: "#D4728C", border: "#EDE3EA" },
  },
];

export const HOME_SECTION_LABELS: Record<HomeSectionId, string> = {
  hero: "Hero banner",
  stats: "Research metrics",
  featured: "Featured post",
  latest: "Latest posts",
  research: "Research areas",
  publications: "Selected publications",
  about: "About snippet",
  newsletter: "Newsletter signup",
};

export const DEFAULT_CONFIG: SiteConfig = {
  site: {
    name: "Dr. Md Murshed Hasan Sarkar",
    tagline: "Microbiology · Immunology · Genomics · Bioinformatics",
    description:
      "Research notes, articles and publications by Dr. Md Murshed Hasan Sarkar, Assistant Professor of Microbiology at North South University.",
    logoUrl: "",
    logoText: "MS",
    faviconUrl: "",
    language: "en",
  },
  theme: {
    colors: PRESET_PALETTES[0].colors,
    headingFont: "Source Serif 4",
    bodyFont: "Inter",
    baseFontSize: 17,
    radius: 10,
    contentWidth: 1160,
    headerStyle: "classic",
    stickyHeader: true,
    cardStyle: "accent-top",
    heroStyle: "split",
    postListStyle: "grid",
  },
  hero: {
    eyebrow: "Department of Microbiology · North South University",
    title: "Exploring the microbial world, one genome at a time",
    subtitle:
      "Notes and articles on microbiomes, infectious disease genomics, immunoinformatics and the tools of modern microbiology.",
    imageUrl: "",
    primaryCta: { label: "Read the blog", href: "/blog" },
    secondaryCta: { label: "View publications", href: "/publications" },
  },
  profile: {
    name: "Dr. Md Murshed Hasan Sarkar",
    title: "Assistant Professor",
    department: "Department of Microbiology",
    affiliation: "North South University",
    email: "",
    phone: "",
    office: "",
    photoUrl: "",
    shortBio:
      "Assistant Professor of Microbiology at North South University, working at the intersection of microbiology, immunology, genomics and bioinformatics.",
    bio: "<p>Dr. Md Murshed Hasan Sarkar is an Assistant Professor in the Department of Microbiology at North South University, Dhaka, Bangladesh.</p><p>His research spans microbiology, immunology, genomics and bioinformatics, including the human microbiome in infectious disease, genomic surveillance of SARS-CoV-2 and dengue, immunoinformatics-driven vaccine design, bacteriophage biocontrol and genome mining of bacteria for bioactive compounds.</p>",
    interests: ["Microbiology", "Immunology", "Genomics", "Bioinformatics"],
    education: [],
    experience: [
      { role: "Assistant Professor", organization: "Department of Microbiology, North South University", period: "Present" },
    ],
    awards: [],
    cvUrl: "",
    authorAliases: ["MMH Sarkar", "MH Sarkar", "Md Murshed Hasan Sarkar", "Md. Murshed Hasan Sarkar"],
  },
  stats: [
    { label: "Citations", value: "382" },
    { label: "h-index", value: "10" },
    { label: "i10-index", value: "12" },
  ],
  statsNote: "Source: Google Scholar",
  social: [{ platform: "scholar", url: "https://scholar.google.com/citations?user=kfJLxc8AAAAJ&hl=en" }],
  nav: [
    { label: "Home", href: "/" },
    { label: "Blog", href: "/blog" },
    { label: "Research", href: "/research" },
    { label: "Publications", href: "/publications" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  footer: {
    text: "© {year} Dr. Md Murshed Hasan Sarkar. All rights reserved.",
    showSocial: true,
    links: [],
  },
  home: {
    sections: [
      { id: "hero", enabled: true, title: "" },
      { id: "stats", enabled: true, title: "Research at a glance" },
      { id: "featured", enabled: true, title: "Featured article" },
      { id: "latest", enabled: true, title: "Latest posts" },
      { id: "research", enabled: true, title: "Research areas" },
      { id: "publications", enabled: true, title: "Selected publications" },
      { id: "about", enabled: false, title: "About me" },
      { id: "newsletter", enabled: true, title: "" },
    ],
    latestCount: 6,
    publicationsCount: 5,
  },
  blog: {
    title: "Blog",
    intro: "Articles, research notes and commentary on microbiology, genomics and public health.",
    postsPerPage: 9,
  },
  publicationsPage: {
    title: "Publications",
    intro: "Peer-reviewed articles and other scholarly work.",
    scholarUrl: "https://scholar.google.com/citations?user=kfJLxc8AAAAJ&hl=en",
  },
  researchPage: {
    title: "Research",
    intro: "Current research themes and the questions that drive them.",
  },
  contactPage: {
    title: "Contact",
    intro: "For research collaborations, student supervision or media enquiries, send a message using the form below.",
  },
  newsletter: {
    title: "Stay in the loop",
    text: "Get new articles and research updates by email. No spam, unsubscribe any time.",
    buttonLabel: "Subscribe",
  },
  features: {
    comments: true,
    moderateComments: true,
    newsletter: true,
    contactForm: true,
    search: true,
    readingTime: true,
    shareButtons: true,
    relatedPosts: true,
    authorBox: true,
    rss: true,
  },
  seo: {
    titleTemplate: "%s | Dr. Md Murshed Hasan Sarkar",
    description:
      "Research notes, articles and publications on microbiology, immunology, genomics and bioinformatics.",
    keywords: "microbiology, immunology, genomics, bioinformatics, microbiome, SARS-CoV-2, North South University",
    ogImage: "",
  },
  customCss: "",
};

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Deep merge `override` onto `base`. Arrays and primitives replace. */
export function deepMerge<T>(base: T, override: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(override)) {
    return (override === undefined ? base : (override as T));
  }
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(override)) {
    if (v === undefined) continue;
    const b = (base as Record<string, unknown>)[k];
    out[k] = isPlainObject(b) && isPlainObject(v) ? deepMerge(b, v) : v;
  }
  return out as T;
}

/** Ensure every known home section exists (new ones appended, disabled). */
export function normalizeConfig(cfg: SiteConfig): SiteConfig {
  const ids = Object.keys(HOME_SECTION_LABELS) as HomeSectionId[];
  const existing = cfg.home.sections.filter((s) => ids.includes(s.id));
  const missing = ids
    .filter((id) => !existing.some((s) => s.id === id))
    .map((id) => DEFAULT_CONFIG.home.sections.find((s) => s.id === id) ?? { id, enabled: false, title: "" })
    .map((s) => ({ ...s, enabled: false }));
  return { ...cfg, home: { ...cfg.home, sections: [...existing, ...missing] } };
}

export function googleFontsHref(fonts: string[]): string {
  const unique = [...new Set(fonts.filter(Boolean))];
  const families = unique
    .map((name) => {
      const opt = FONT_OPTIONS.find((f) => f.name === name);
      const weights = opt?.weights ?? "400;600;700";
      return `family=${encodeURIComponent(name).replace(/%20/g, "+")}:wght@${weights}`;
    })
    .join("&");
  return `https://fonts.googleapis.com/css2?${families}&display=swap`;
}

export function fontStack(name: string): string {
  const opt = FONT_OPTIONS.find((f) => f.name === name);
  const fallback =
    opt?.category === "serif" || opt?.category === "display"
      ? "Georgia, 'Times New Roman', serif"
      : "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  return `'${name}', ${fallback}`;
}
