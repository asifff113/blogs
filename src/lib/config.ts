import "server-only";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { db, settings } from "@/db";
import { DEFAULT_CONFIG, deepMerge, normalizeConfig, type SiteConfig } from "./site-config";

/** Site configuration for this request (deduplicated per render). */
export const getConfig = cache(async (): Promise<SiteConfig> => {
  try {
    const row = await db.query.settings.findFirst({ where: eq(settings.key, "site") });
    return normalizeConfig(deepMerge(DEFAULT_CONFIG, row?.value ?? {}));
  } catch (err) {
    console.error("[config] falling back to defaults:", err);
    return DEFAULT_CONFIG;
  }
});

export async function saveConfig(next: SiteConfig) {
  const value = normalizeConfig(deepMerge(DEFAULT_CONFIG, next));
  await db
    .insert(settings)
    .values({ key: "site", value, updatedAt: new Date() })
    .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: new Date() } });
  return value;
}
