// Configuration for drizzle-kit (the command line tool for migrations).
//   npm run db:generate -> writes SQL files to ./drizzle (no database needed)
//   npm run db:migrate  -> runs these SQL files against DATABASE_URL

import { defineConfig } from "drizzle-kit";

// drizzle-kit does not read .env by itself
try {
  process.loadEnvFile();
} catch {
  // No .env file: use the real environment variables
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
