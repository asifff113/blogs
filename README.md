# Academic Blog

A personal website and blog for **Dr. Md Murshed Hasan Sarkar**, Assistant Professor, Department of Microbiology, North South University.

Readers can browse articles, research areas, publications and the author's profile. Everything (posts, pages, colors, fonts, layout, homepage sections, profile, menu and more) is managed from a built-in admin panel, with no code changes needed.

## Features

**Public website**

- Homepage with hero, research metrics, featured post, latest posts, research areas, selected publications and newsletter signup. Every section can be turned on or off, renamed and reordered.
- Blog with search, categories, tags and pagination
- Article pages with reading time, share buttons, author box, previous/next links, related posts and moderated comments
- Publications page with search, type filter and sorting by year or citations; the owner's name is highlighted in author lists
- Research, About/CV and Contact pages, plus unlimited custom pages (`/your-page`)
- RSS feed (`/rss.xml`), sitemap, robots.txt, Open Graph tags and structured data for search engines
- Responsive light design, built to be readable on phones

**Admin panel (`/admin`)**

- Rich-text editor with image upload (paste or drag and drop), headings, lists, quotes, code, links, alignment and an HTML view
- Drafts, scheduled publishing, featured posts, cover images and per-post SEO fields
- Categories and tags, custom pages, publications (with BibTeX import), research areas, media library
- Comment moderation, contact messages, newsletter subscribers with CSV export
- **Appearance**: color presets, a color picker for every color with contrast warnings, 23 Google Fonts (including Bengali), header, hero, card and list styles, corner roundness, content width, homepage sections, custom CSS, and a live preview
- **Site settings**: site name, logo, favicon, hero text, profile and CV, metrics, social and academic links, menu, footer, page text, feature switches and SEO
- Multiple admin accounts and password change

## Tech stack

- [Next.js](https://nextjs.org) (App Router), React, TypeScript, Tailwind CSS
- [Drizzle ORM](https://orm.drizzle.team) with PostgreSQL
- Local development uses [PGlite](https://pglite.dev), an embedded Postgres, so there is nothing to install
- Image uploads go to [Vercel Blob](https://vercel.com/storage/blob) in production, or to local disk

## Getting started (local)

Requirements: Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env      # then edit SESSION_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD
npm run setup             # creates the local database and seeds sample content
npm run dev
```

Open http://localhost:3000 for the site and http://localhost:3000/admin to sign in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`. After signing in, change the password under **Admin → Account**.

The local database lives in `.data/` (git-ignored). Delete that folder and run `npm run setup` again to start fresh.

## Deploying (Vercel)

1. Import this repository in Vercel.
2. Add a Postgres database (for example **Neon** from the Vercel Marketplace). This sets `DATABASE_URL`.
3. Optionally add **Vercel Blob** storage for image uploads. This sets `BLOB_READ_WRITE_TOKEN`.
4. Set these environment variables:
   - `SESSION_SECRET`: a long random string
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD`: the first admin account
   - `NEXT_PUBLIC_SITE_URL`: the public URL, for example `https://example.com`
5. Deploy. The build runs database migrations automatically.
6. Seed the first admin and starter content once from your computer:
   ```bash
   DATABASE_URL="postgres://..." ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run db:seed
   ```

Any Node.js host with PostgreSQL works too: set the same variables, then run `npm run build` and `npm start`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Run migrations, then build for production |
| `npm start` | Start the production server |
| `npm run setup` | Migrate and seed the database |
| `npm run db:generate` | Create a migration after changing `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Seed settings, the admin user and starter content (only fills empty tables) |
| `npm run lint` / `npm run typecheck` | Code checks |

## Project structure

```
src/
  app/(site)/        public pages (home, blog, research, publications, about, contact, custom pages)
  app/admin/         admin panel, login and server actions
  app/api/upload/    file uploads
  components/site/   public UI components
  components/admin/  admin UI (editor, settings, appearance, lists)
  db/                database schema and connection
  lib/               config/settings, auth, queries, sanitizing, storage
scripts/             migrate and seed scripts
drizzle/             SQL migrations
```

## License

MIT. See [LICENSE](LICENSE).
