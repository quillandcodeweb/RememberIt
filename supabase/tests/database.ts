import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";

/**
 * The parts of Supabase that our migrations rely on. The default privileges
 * copy Supabase's older, wide-open setting, so these tests prove that our own
 * rules protect the data whichever setting a project has.
 */
const SUPABASE_STAND_IN = `
  create role anon nologin;
  create role authenticated nologin;
  grant usage on schema public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;

  create schema auth;
  grant usage on schema auth to anon, authenticated;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$
    select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid
  $$;
`;

const migrationsFolder = fileURLToPath(new URL("../migrations/", import.meta.url));

export async function createDatabase() {
  const db = new PGlite();
  await db.exec(SUPABASE_STAND_IN);
  for (const file of readdirSync(migrationsFolder).sort()) {
    await db.exec(readFileSync(migrationsFolder + file, "utf8"));
  }
  return db;
}

export type Row = Record<string, unknown>;

/** Runs one statement the way the app would: as a signed-in person, or as a visitor. */
export async function runAs(
  db: PGlite,
  userId: string | null,
  sql: string,
  params: unknown[] = [],
): Promise<Row[]> {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claims', $1, true)", [
      userId ? JSON.stringify({ sub: userId }) : "",
    ]);
    await tx.exec(`set local role ${userId ? "authenticated" : "anon"}`);
    return (await tx.query<Row>(sql, params)).rows;
  });
}
