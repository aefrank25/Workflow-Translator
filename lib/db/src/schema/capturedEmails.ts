import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const capturedEmails = pgTable("captured_emails", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  source: text("source").notNull().default("unknown"),
  capturedAt: timestamp("captured_at", { withTimezone: true }).defaultNow().notNull(),
});

export type CapturedEmail = typeof capturedEmails.$inferSelect;
