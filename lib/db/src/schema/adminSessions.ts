import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const adminSessions = pgTable("admin_sessions", {
  token: text("token").primaryKey(),
  adminIdentifier: text("admin_identifier").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type AdminSession = typeof adminSessions.$inferSelect;
