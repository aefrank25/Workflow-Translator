import { pgTable, uuid, text, jsonb, timestamp, boolean, index } from "drizzle-orm/pg-core";

export const reports = pgTable(
  "reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    clerkUserId: text("clerk_user_id").notNull(),
    workflowInput: text("workflow_input").notNull(),
    reportJson: jsonb("report_json").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    isPaid: boolean("is_paid").notNull().default(false),
    stripeSessionId: text("stripe_session_id"),
    unlockedAt: timestamp("unlocked_at", { withTimezone: true }),
  },
  (table) => [index("reports_clerk_user_id_idx").on(table.clerkUserId)],
);

export type Report = typeof reports.$inferSelect;
export type InsertReport = typeof reports.$inferInsert;
