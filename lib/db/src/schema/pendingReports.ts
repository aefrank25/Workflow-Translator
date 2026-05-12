import { pgTable, uuid, text, jsonb, timestamp } from "drizzle-orm/pg-core";

export const pendingReports = pgTable("pending_reports", {
  id: uuid("id").defaultRandom().primaryKey(),
  workflowInput: text("workflow_input").notNull(),
  reportJson: jsonb("report_json").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export type PendingReport = typeof pendingReports.$inferSelect;
export type InsertPendingReport = typeof pendingReports.$inferInsert;
