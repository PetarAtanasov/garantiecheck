// Connection to the Neon database. SERVER ONLY: never import this in a
// "use client" file, otherwise DATABASE_URL could end up in the browser.
//
// The Neon driver talks to the database over HTTP, which suits Vercel:
// no open connection has to be kept alive between requests.

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema.ts";

function verbindungErstellen() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL fehlt. Bitte in .env eintragen (siehe .env.example).");
  }
  return drizzle(neon(url), { schema });
}

let db: ReturnType<typeof verbindungErstellen> | undefined;

// Created on first use, so importing this file alone never needs the secret
export function getDb() {
  db ??= verbindungErstellen();
  return db;
}
