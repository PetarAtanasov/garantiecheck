// Database schema with Drizzle ORM.
// Each table is written in TypeScript; drizzle-kit turns it into SQL migrations.
// Tables for the MVP (see docs/konzept.md, "Datenmodell").
// agent_runs follows together with the Claude step.

import { date, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

// One warranty case
export const cases = pgTable("cases", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  modell: text("modell"),
  fin: text("fin"),
  // mode "string": dates stay "2025-03-10", the same format as in the form
  erstzulassung: date("erstzulassung", { mode: "string" }),
  km_stand: integer("km_stand"),
  reparaturdatum: date("reparaturdatum", { mode: "string" }),
  schadensart: text("schadensart"),
  beschreibung: text("beschreibung"),
  // Entwurf -> Rückfrage -> Bereit (concept: "Fallübersicht")
  status: text("status").notNull().default("Entwurf"),
  erstellt_am: timestamp("erstellt_am", { withTimezone: true }).notNull().defaultNow(),
});

// Fault codes of a case (a case can have several)
export const faultCodes = pgTable("fault_codes", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  // Deleting a case also deletes its fault codes
  case_id: integer("case_id")
    .notNull()
    .references(() => cases.id, { onDelete: "cascade" }),
  code: text("code").notNull(),
  beschreibung: text("beschreibung").notNull().default(""),
});

// Photos and receipts of a case (upload comes later; for now only placeholders)
export const attachments = pgTable("attachments", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  case_id: integer("case_id")
    .notNull()
    .references(() => cases.id, { onDelete: "cascade" }),
  typ: text("typ").notNull(), // "Foto" or "Beleg"
  url: text("url").notNull(),
});
