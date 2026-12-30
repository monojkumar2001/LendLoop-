import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const CATEGORIES = [
  "power tools",
  "garden",
  "kitchen",
  "camping",
  "cleaning",
  "other",
] as const;

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    name: v.string(),
    // Email is stored only so n8n can notify the right person.
    // It is never returned by public queries.
    email: v.optional(v.string()),
    role: v.union(v.literal("admin"), v.literal("user")),
    trustedLender: v.boolean(),
  }).index("by_clerk_id", ["clerkId"]),

  tools: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    category: v.string(),
    condition: v.string(),
    description: v.string(),
    // Availability is derived from loans too, but a simple flag lets the
    // owner pause a listing and keeps the public list query cheap.
    available: v.boolean(),
  })
    .index("by_owner", ["ownerId"])
    .index("by_category", ["category"]),

  // A borrow request becomes a loan once approved; one table, status-driven.
  loans: defineTable({
    toolId: v.id("tools"),
    borrowerId: v.id("users"),
    lenderId: v.id("users"),
    startDate: v.number(), // ms epoch
    endDate: v.number(), // ms epoch, due-back date
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("declined"),
      v.literal("returned"),
    ),
    returnedAt: v.optional(v.number()),
    reminderCount: v.number(),
    lastReminderAt: v.optional(v.number()),
  })
    .index("by_borrower", ["borrowerId"])
    .index("by_lender", ["lenderId"])
    .index("by_tool", ["toolId"])
    .index("by_status_end", ["status", "endDate"]),

  // Every automation event (notification sent, reminder sent, failures)
  // is logged here and shown in the UI next to the loan.
  automationActivity: defineTable({
    loanId: v.optional(v.id("loans")),
    type: v.string(), // e.g. "request_notification", "overdue_reminder"
    message: v.string(),
    // Idempotency: n8n retries reuse the same key, so a retried write-back
    // never creates a duplicate record.
    idempotencyKey: v.string(),
  })
    .index("by_loan", ["loanId"])
    .index("by_idempotency_key", ["idempotencyKey"]),
});
