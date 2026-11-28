import "./env";
import path from "node:path";
import fs from "node:fs";

const migrationsFolder = path.resolve(process.cwd(), "drizzle");

async function main() {
  const url = process.env.DATABASE_URL;
  if (url) {
    const postgres = (await import("postgres")).default;
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    // Prefer a direct (non-pooled) connection for migrations when the host provides one, e.g. Neon.
    const client = postgres(process.env.DATABASE_URL_UNPOOLED || url, { max: 1, prepare: false });
    await migrate(drizzle(client), { migrationsFolder });
    await client.end();
    console.log("✓ Migrated Postgres database");
  } else {
    if (process.env.VERCEL) {
      console.error("DATABASE_URL is not set — skipping migrations on Vercel.");
      process.exit(1);
    }
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    const { PGLITE_DIR } = await import("../src/db/client");
    fs.mkdirSync(PGLITE_DIR, { recursive: true });
    const client = new PGlite(PGLITE_DIR);
    await migrate(drizzle(client), { migrationsFolder });
    await client.close();
    console.log("✓ Migrated local PGlite database at", PGLITE_DIR);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
