// Server-side only: never import this from a client component, or the
// database connection string would be exposed in the browser bundle.
// The NEXT_PUBLIC_ fallback keeps existing .env.local files working.
import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';

const databaseUrl =
  process.env.DATABASE_URL || process.env.NEXT_PUBLIC_DRIZZLE_DB_URL;

if (!databaseUrl) {
  throw new Error(
    'DATABASE_URL is not set. Copy .env.example to .env.local and add your Neon connection string.'
  );
}

const sql = neon(databaseUrl);
export const db = drizzle(sql);
