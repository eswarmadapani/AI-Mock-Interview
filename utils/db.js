import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema'

// Prefer secure server-side env var, with legacy NEXT_PUBLIC_ fallback only if needed
const databaseUrl =
  process.env.DATABASE_URL || process.env.NEXT_PUBLIC_DRIZZLE_DB_URL;

if (!databaseUrl) {
  throw new Error(
    'DATABASE_URL is not set. Copy .env.example to .env.local and add your Neon connection string.'
  );
}

const sql = neon(databaseUrl);
export const db = drizzle(sql, { schema });
