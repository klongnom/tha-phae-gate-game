import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import { Pool } from "pg";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString: databaseUrl,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool, { schema });

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Runs a transaction under the non-superuser `app_user` role so that the
 * Row Level Security policies defined in src/db/init.sql are enforced by
 * PostgreSQL itself. The connection pool normally uses the privileged role
 * (equivalent to Supabase's service_role); this helper is used for
 * user-scoped writes so that RLS acts as a real second line of defence.
 */
export async function withRls<T>(
  userId: string,
  role: "player" | "admin",
  fn: (tx: Tx) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql.raw("SET LOCAL ROLE app_user"));
    await tx.execute(
      sql`SELECT set_config('app.current_user_id', ${userId}, true), set_config('app.current_role', ${role}, true)`,
    );
    return fn(tx);
  });
}
