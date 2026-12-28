import { copyFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
const cache = globalThis as unknown as { dbPool?: pg.Pool; dbLocal?: Promise<PGlite> };

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  if (databaseUrl !== "") {
    cache.dbPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 });
    return (await cache.dbPool.query(text, params)).rows as T[];
  }
  const building =
    process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build";
  if (published && !building) {
    throw new Error("DATABASE_URL is not set: declare the database in cursor-app.json and publish again");
  }
  cache.dbLocal ??= startLocal().catch((error: unknown) => {
    cache.dbLocal = undefined;
    throw error;
  });
  return (await (await cache.dbLocal).query<T>(text, params)).rows;
}

async function ensureBundledPgliteAssets() {
  const destDir = join(process.cwd(), ".output/server/_libs");
  const srcDir = join(process.cwd(), "node_modules/@electric-sql/pglite/dist");
  if (!existsSync(destDir) || !existsSync(srcDir)) return;
  for (const file of ["pglite.data", "pglite.wasm", "initdb.wasm"]) {
    const dest = join(destDir, file);
    if (!existsSync(dest)) await copyFile(join(srcDir, file), dest);
  }
}

async function startLocal(): Promise<PGlite> {
  await ensureBundledPgliteAssets();
  const persistLocal = process.env.npm_lifecycle_event !== "test";
  const db = new PGlite(persistLocal ? ".pglite" : undefined);
  try {
    await db.exec("create table if not exists schema_migrations (name text primary key)");
    const done = new Set(
      (await db.query<{ name: string }>("select name from schema_migrations")).rows.map((r) => r.name),
    );
    const files = (await readdir("migrations").catch(() => [])).filter((f) => f.endsWith(".sql")).sort();
    for (const file of files.filter((f) => !done.has(f))) {
      const migration = await readFile(`migrations/${file}`, "utf8");
      await db.transaction(async (tx) => {
        await tx.exec(migration);
        await tx.query("insert into schema_migrations (name) values ($1)", [file]);
      });
    }
    return db;
  } catch (error) {
    await db.close().catch(() => undefined);
    throw error;
  }
}
