import "server-only";
import { createDb, type DB } from "./client";

const g = globalThis as unknown as { __blogDb?: DB };

function getDb(): DB {
  if (!g.__blogDb) g.__blogDb = createDb();
  return g.__blogDb;
}

/**
 * Lazily-initialised database. Nothing connects until the first query, so
 * importing this module during `next build` never opens a connection.
 */
export const db = new Proxy({} as DB, {
  get(_target, prop) {
    const real = getDb() as unknown as Record<string | symbol, unknown>;
    const value = real[prop];
    return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(real) : value;
  },
});

export * from "./schema";
