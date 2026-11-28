import path from "node:path";
import fs from "node:fs";
import postgres from "postgres";
import { drizzle as drizzlePostgres, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import * as schema from "./schema";

export type DB = PostgresJsDatabase<typeof schema>;

export const PGLITE_DIR = path.resolve(process.cwd(), process.env.PGLITE_DIR || ".data/pglite");

/**
 * Production: a real Postgres server via DATABASE_URL.
 * Development: an embedded Postgres (PGlite) stored on disk — no install needed.
 * Both expose the same Drizzle query API.
 */
export function createDb(): DB {
  const url = process.env.DATABASE_URL;
  if (url) {
    const client = postgres(url, { prepare: false, max: 5 });
    return drizzlePostgres(client, { schema });
  }
  if (process.env.VERCEL) {
    throw new Error("DATABASE_URL is not set. Add a Postgres database to this deployment.");
  }
  fs.mkdirSync(PGLITE_DIR, { recursive: true });
  const client = new PGlite(PGLITE_DIR);
  return drizzlePglite(client, { schema }) as unknown as DB;
}
