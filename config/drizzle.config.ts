import { defineConfig } from "drizzle-kit";
import { config } from "dotenv";

// drizzle-kit runs outside Next.js, so load .env.local explicitly.
config({ path: ".env.local" });

export default defineConfig({
  out: "./drizzle",
  schema: "./backend/models/schema.js",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL || process.env.NEXT_PUBLIC_DRIZZLE_DB_URL,
  },
});
