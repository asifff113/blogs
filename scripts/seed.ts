import "./env";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import { createDb } from "../src/db/client";
import * as s from "../src/db/schema";
import { DEFAULT_CONFIG } from "../src/lib/site-config";

/**
 * Idempotent seed: only fills tables that are empty, so it is safe to re-run.
 * Usage: npm run db:seed
 */

const SCHOLAR = "https://scholar.google.com/scholar?q=";

const publications: Omit<typeof s.publications.$inferInsert, "id">[] = [
  { title: "SARS-CoV-2 infection reduces human nasopharyngeal commensal microbiome with inclusion of pathobionts", authors: "MN Hoque, MMH Sarkar, MS Rahman, S Akter, TA Banu, B Goswami, et al.", venue: "Scientific Reports", details: "11 (1), 24042", year: 2021, citations: 63, featured: true },
  { title: "Differential gene expression profiling reveals potential biomarkers and pharmacological compounds against SARS-CoV-2: Insights from machine learning and bioinformatics approaches", authors: "MN Hoque, MMH Sarkar, MA Khan, MA Hossain, MI Hasan, MH Rahman, et al.", venue: "Frontiers in Immunology", details: "13, 918692", year: 2022, citations: 40, featured: true },
  { title: "Immunoinformatics approach to epitope-based vaccine design against the SARS-CoV-2 in Bangladeshi patients", authors: "S Akter, M Shahab, MMH Sarkar, C Hayat, TA Banu, B Goswami, I Jahan, et al.", venue: "Journal of Genetic Engineering and Biotechnology", details: "20 (1), 136", year: 2022, citations: 34, featured: true },
  { title: "Phenotypic characterization and genomic analysis of a Salmonella phage L223 for biocontrol of Salmonella spp. in poultry", authors: "MAS Khan, Z Islam, C Barua, MMH Sarkar, MF Ahmed, SR Rahman", venue: "Scientific Reports", details: "14 (1), 15347", year: 2024, citations: 29, featured: true },
  { title: "Phytochemical Screening and Anti-microbial Activity Studies on Leea macrophylla Seed Extracts", authors: "MB Islam, MMH Sarkar, MZ Shafique, MA Jalil, MZ Haque, R Amin", venue: "Journal of Scientific Research", details: "5 (2), 399-405", year: 2013, citations: 29 },
  { title: "Comparative phylogenetic analysis and transcriptomic profiling of Dengue (DENV-3 genotype I) outbreak in 2021 in Bangladesh", authors: "MMH Sarkar, MS Rahman, MR Islam, A Rahman, MS Islam, TA Banu, et al.", venue: "Virology Journal", details: "20 (1), 127", year: 2023, citations: 17, featured: true },
  { title: "M gene targeted qRT-PCR approach for SARS-CoV-2 virus detection", authors: "MMH Sarkar, SR Naser, SF Chowdhury, MS Khan, MA Habib, S Akter, et al.", venue: "Scientific Reports", details: "13 (1), 16659", year: 2023, citations: 14 },
  { title: "IFNγ suppresses the expression of GFI1 and thereby inhibits Th2 cell proliferation", authors: "MH Sarkar, R Yagi, Y Endo, R Koyama-Nasu, et al.", venue: "PLoS ONE", details: "16 (11)", year: 2021, citations: 14 },
  { title: "Computational design of medicinal compounds to inhibit RBD-hACE2 interaction in the Omicron variant: Unveiling a vulnerable target site", authors: "M Shahab, S Akter, MMH Sarkar, TA Banu, B Goswami, SF Chowdhury, et al.", venue: "Informatics in Medicine Unlocked", details: "40, 101281", year: 2023, citations: 13 },
  { title: "In vitro regeneration of strawberry plant from leaf explants via callus induction", authors: "S Yeasmin, TA Banu, B Goswami, MMH Sarkar, I Jahan, A Habib, S Khan, et al.", venue: "Plant Tissue Culture and Biotechnology", details: "32 (1), 67-75", year: 2022, citations: 13 },
  { title: "Exploring the potential of Bacillus spp. for secondary metabolite production through genome mining approaches", authors: "SR Naser, SF Chowdhury, MMH Sarkar, et al.", venue: "Journal of Genetic Engineering and Biotechnology", details: "23 (4)", year: 2025, citations: 10 },
  { title: "In silico exploration of Serratia sp. BRL41 genome for detecting prodigiosin Biosynthetic Gene Cluster (BGC) and in vitro antimicrobial activity assessment", authors: "F Boby, MNH Bhuiyan, BK Saha, SS Dey, AK Saha, MJ Islam, et al.", venue: "PLoS ONE", details: "18 (11), e0294054", year: 2023, citations: 10 },
  { title: "Comparative analysis of four different solvent extracts of Annona muricata bark based on bioactive compounds and antibacterial effectiveness", authors: "SS Dey, M Al Bashera, SP Moulick, F Ahmed, MZA Sadiq, MS Yeasmin, et al.", venue: "Heliyon", details: "11 (4)", year: 2025, citations: 9 },
  { title: "Genomic characterization of the dominating Beta, V2 variant carrying vaccinated (Oxford-AstraZeneca) and nonvaccinated COVID-19 patient samples in Bangladesh: A metagenomics approach", authors: "MM Rahaman, MMH Sarkar, MS Rahman, MR Islam, I Islam, O Saha, et al.", venue: "Journal of Medical Virology", details: "94 (4), 1670-1688", year: 2022, citations: 9 },
  { title: "A study of effectiveness of natural coatings on the shelf life extension of tomatoes by the observation of tomloxC gene expression", authors: "P Arefin, R Amin, MZA Sadiq, SS Dey, F Boby, MS Parvaz, MMH Sarkar, et al.", venue: "Biosciences Biotechnology Research Asia", details: "17 (03), 459-465", year: 2020, citations: 9 },
  { title: "Transcriptome analysis reveals increased abundance and diversity of opportunistic fungal pathogens in nasopharyngeal tract of COVID-19 patients", authors: "MN Hoque, MS Rahman, MMH Sarkar, MA Habib, S Akter, TA Banu, et al.", venue: "PLoS ONE", details: "18 (1), e0278134", year: 2023, citations: 7 },
  { title: "Genome sequence of a SARS-CoV-2 P.1 variant of concern (20J/501Y.V3) from Bangladesh", authors: "MMH Sarkar, MFA Rabbi, S Akter, TA Banu, B Goswami, I Jahan, et al.", venue: "Microbiology Resource Announcements", details: "10 (27)", year: 2021, citations: 7 },
  { title: "An insight into the genome-wide analysis of bacterial defense mechanisms in a uropathogenic Morganella morganii isolate from Bangladesh", authors: "SM Al Sium, B Goswami, SF Chowdhury, SR Naser, MK Sarkar, MJ Faruq, et al.", venue: "PLoS ONE", details: "20 (1), e0313141", year: 2025, citations: 6 },
  { title: "Genome sequencing of the SARS-CoV-2 Delta (B.1.617.2) variant of concern detected in Bangladesh", authors: "TA Banu, MMH Sarkar, S Akter, B Goswami, I Jahan, E Osman, et al.", venue: "Microbiology Resource Announcements", details: "10 (48), e00849-21", year: 2021, citations: 6 },
  { title: "Extension of mango shelf life by Aloe vera coating and gene expression", authors: "P Arefin, R Amin, MZA Sadiq, SS Dey, F Boby, MMH Sarkar, MS Habib, et al.", venue: "Bangladesh Journal of Nutrition", details: "32 (1), 45-55", year: 2019, citations: 5 },
].map((p) => ({ type: "journal", url: SCHOLAR + encodeURIComponent(p.title), ...p }));

const researchAreas = [
  { title: "Human microbiome and infection", icon: "microscope", description: "How viral infections such as SARS-CoV-2 reshape the nasopharyngeal microbiome, shifting the balance from commensals towards opportunistic bacterial and fungal pathogens." },
  { title: "Viral genomics and surveillance", icon: "dna", description: "Whole-genome sequencing, phylogenetics and transcriptomics of circulating SARS-CoV-2 variants and dengue virus outbreaks in Bangladesh." },
  { title: "Immunoinformatics and vaccine design", icon: "shield-check", description: "Computational epitope prediction, host gene-expression biomarkers and in silico drug design against emerging viral targets." },
  { title: "Bacteriophages and biocontrol", icon: "bug", description: "Isolation and genomic characterisation of bacteriophages as alternatives to antibiotics for controlling Salmonella in poultry." },
  { title: "Genome mining and natural products", icon: "flask-conical", description: "Mining bacterial genomes such as Bacillus and Serratia for biosynthetic gene clusters, and screening plant extracts for antimicrobial compounds." },
  { title: "Molecular diagnostics", icon: "test-tube", description: "Designing and validating qRT-PCR assays and other molecular tools for rapid pathogen detection." },
].map((r, i) => ({ ...r, sortOrder: i }));

const categories = [
  { name: "Research notes", slug: "research-notes", description: "Short write-ups on ongoing and published research." },
  { name: "Microbiome", slug: "microbiome", description: "The microbial communities that live in and on us." },
  { name: "Genomics", slug: "genomics", description: "Sequencing, bioinformatics and genome analysis." },
  { name: "Immunology", slug: "immunology", description: "The immune system, vaccines and host response." },
  { name: "Teaching and mentoring", slug: "teaching", description: "Notes for students and early-career researchers." },
  { name: "Public health", slug: "public-health", description: "Infectious disease and health in Bangladesh and beyond." },
];

function samplePosts(catIds: Record<string, number>, authorId: number) {
  const day = 24 * 60 * 60 * 1000;
  const now = Date.now();
  return [
    {
      title: "Welcome to the blog",
      slug: "welcome",
      categoryId: catIds["research-notes"],
      excerpt: "A new home for research notes, articles for students and updates from the lab.",
      content:
        "<p>Welcome! This blog is a place to share research notes, explain new findings in plain language, and post updates for students and collaborators.</p><h2>What you'll find here</h2><ul><li><strong>Research notes</strong>: short summaries of published and ongoing work.</li><li><strong>Explainers</strong>: microbiology, genomics and bioinformatics concepts made accessible.</li><li><strong>For students</strong>: advice on lab work, data analysis and scientific writing.</li></ul><p>Subscribe to the newsletter to get new posts by email.</p><blockquote><p>This is a starter post. Edit or delete it from the admin panel.</p></blockquote>",
      publishedAt: new Date(now - 1 * day),
      tags: ["announcements"],
    },
    {
      title: "What the nasopharyngeal microbiome tells us about COVID-19",
      slug: "nasopharyngeal-microbiome-covid-19",
      categoryId: catIds["microbiome"],
      featured: true,
      excerpt: "SARS-CoV-2 infection is associated with a loss of commensal bacteria in the nose and throat, and with the appearance of opportunistic pathobionts.",
      content:
        "<p>The nasopharynx is home to a diverse community of microbes that help keep pathogens in check. Our study in <em>Scientific Reports</em> (2021) compared the nasopharyngeal microbiome of people infected with SARS-CoV-2 with that of healthy individuals.</p><h2>Key observations</h2><ul><li>Infection was associated with a <strong>reduction in commensal bacteria</strong>.</li><li>Communities from infected patients included <strong>pathobionts</strong>, organisms that are normally harmless but can cause disease when conditions change.</li></ul><p>A follow-up transcriptome study (<em>PLoS ONE</em>, 2023) found an increased abundance and diversity of opportunistic fungal pathogens in the nasopharyngeal tract of COVID-19 patients.</p><h2>Why it matters</h2><p>Changes in the resident microbiome may influence secondary infections and disease outcomes. Understanding these shifts can guide better monitoring and treatment strategies.</p><blockquote><p>This is a starter post. Edit or delete it from the admin panel.</p></blockquote>",
      publishedAt: new Date(now - 6 * day),
      tags: ["sars-cov-2", "microbiome", "metagenomics"],
    },
    {
      title: "Bacteriophages: an ally against Salmonella in poultry",
      slug: "bacteriophages-salmonella-poultry",
      categoryId: catIds["genomics"],
      excerpt: "Phages are viruses that infect bacteria. Here is how a newly characterised Salmonella phage could support biocontrol in poultry farming.",
      content:
        "<p>Antibiotic resistance is a growing concern in food production. <strong>Bacteriophages</strong>, viruses that specifically infect bacteria, offer a targeted alternative.</p><p>In our 2024 <em>Scientific Reports</em> paper we described the phenotypic characterisation and genomic analysis of <strong>Salmonella phage L223</strong> and evaluated its potential for biocontrol of <em>Salmonella</em> spp. in poultry.</p><h2>Why genomics matters for phage therapy</h2><p>Sequencing a phage genome helps confirm that it is lytic and that it does not carry undesirable genes such as toxin or antibiotic-resistance genes. These are essential safety checks before any practical application.</p><blockquote><p>This is a starter post. Edit or delete it from the admin panel.</p></blockquote>",
      publishedAt: new Date(now - 14 * day),
      tags: ["phage", "salmonella", "food-safety"],
    },
  ].map((p) => ({ ...p, status: "published", authorId }));
}

async function main() {
  const db = createDb();
  const count = async (table: PgTable) =>
    Number((await db.select({ n: sql<number>`count(*)` }).from(table))[0].n);

  // Settings
  if ((await count(s.settings)) === 0) {
    await db.insert(s.settings).values({ key: "site", value: DEFAULT_CONFIG });
    console.log("✓ settings");
  }

  // Admin user
  let adminId: number;
  const existing = await db.select().from(s.users).limit(1);
  if (existing.length === 0) {
    const email = (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    if (!password || password.length < 8) throw new Error("Set ADMIN_PASSWORD (8+ characters) in .env before seeding.");
    const [u] = await db
      .insert(s.users)
      .values({ email, name: process.env.ADMIN_NAME || "Site Admin", passwordHash: await bcrypt.hash(password, 12) })
      .returning();
    adminId = u.id;
    console.log(`✓ admin user ${email} (password from ADMIN_PASSWORD)`);
  } else {
    adminId = existing[0].id;
  }

  if ((await count(s.publications)) === 0) {
    await db.insert(s.publications).values(publications);
    console.log(`✓ ${publications.length} publications`);
  }
  if ((await count(s.researchAreas)) === 0) {
    await db.insert(s.researchAreas).values(researchAreas);
    console.log(`✓ ${researchAreas.length} research areas`);
  }
  if ((await count(s.categories)) === 0) {
    await db.insert(s.categories).values(categories);
    console.log(`✓ ${categories.length} categories`);
  }
  if ((await count(s.posts)) === 0) {
    const cats = await db.select().from(s.categories);
    const catIds = Object.fromEntries(cats.map((c) => [c.slug, c.id]));
    for (const { tags: tagSlugs, ...post } of samplePosts(catIds, adminId)) {
      const [created] = await db.insert(s.posts).values(post).returning();
      for (const slug of tagSlugs) {
        const name = slug.replace(/-/g, " ").replace(/^sars cov 2$/, "SARS-CoV-2");
        const [tag] = await db
          .insert(s.tags)
          .values({ name, slug })
          .onConflictDoUpdate({ target: s.tags.slug, set: { slug } })
          .returning();
        await db.insert(s.postTags).values({ postId: created.id, tagId: tag.id }).onConflictDoNothing();
      }
    }
    console.log("✓ sample posts");
  }

  const client = (db as unknown as { $client: { close?: () => Promise<void>; end?: () => Promise<void> } }).$client;
  await (client.close?.() ?? client.end?.());
  console.log("Seed complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
