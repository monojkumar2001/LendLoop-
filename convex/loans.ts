import { internalMutation, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { requireAdmin, requireUser } from "./lib";

async function enrich(ctx: any, loans: any[]) {
  return await Promise.all(
    loans.map(async (loan) => {
      const tool = await ctx.db.get(loan.toolId);
      const borrower = await ctx.db.get(loan.borrowerId);
      const lender = await ctx.db.get(loan.lenderId);
      const activity = await ctx.db
        .query("automationActivity")
        .withIndex("by_loan", (q: any) => q.eq("loanId", loan._id))
        .order("desc")
        .take(5);
      return {
        ...loan,
        toolName: tool?.name ?? "(removed tool)",
        borrowerName: borrower?.name.split(" ")[0] ?? "Neighbor",
        lenderName: lender?.name.split(" ")[0] ?? "Neighbor",
        overdue:
          loan.status === "approved" && loan.endDate < Date.now(),
        activity,
      };
    }),
  );
}

export const requestBorrow = mutation({
  args: {
    toolId: v.id("tools"),
    startDate: v.number(),
    endDate: v.number(),
  },
  handler: async (ctx, args) => {
    const borrower = await requireUser(ctx);
    const tool = await ctx.db.get(args.toolId);
    if (!tool) throw new Error("Tool not found");
    if (tool.ownerId === borrower._id) {
      throw new Error("You cannot borrow your own tool");
    }
    if (args.endDate <= args.startDate) {
      throw new Error("End date must be after start date");
    }
    const loanId = await ctx.db.insert("loans", {
      toolId: args.toolId,
      borrowerId: borrower._id,
      lenderId: tool.ownerId,
      startDate: args.startDate,
      endDate: args.endDate,
      status: "pending",
      reminderCount: 0,
    });
    // Fire-and-forget n8n notification (signed webhook, see automation.ts).
    await ctx.scheduler.runAfter(0, internal.automation.notifyN8n, {
      loanId,
      event: "request_created",
    });
    return loanId;
  },
});

export const myRequests = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const loans = await ctx.db
      .query("loans")
      .withIndex("by_borrower", (q) => q.eq("borrowerId", user._id))
      .order("desc")
      .collect();
    return await enrich(ctx, loans);
  },
});

export const incomingRequests = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const loans = await ctx.db
      .query("loans")
      .withIndex("by_lender", (q) => q.eq("lenderId", user._id))
      .order("desc")
      .collect();
    return await enrich(ctx, loans);
  },
});

/** Admin: view all loans. */
export const allLoansAdmin = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const loans = await ctx.db.query("loans").order("desc").collect();
    return await enrich(ctx, loans);
  },
});

export const respond = mutation({
  args: {
    loanId: v.id("loans"),
    decision: v.union(v.literal("approved"), v.literal("declined")),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const loan = await ctx.db.get(args.loanId);
    if (!loan) throw new Error("Request not found");
    // Only the tool owner may approve/decline requests on their tools.
    if (loan.lenderId !== user._id) throw new Error("Not your tool");
    if (loan.status !== "pending") throw new Error("Already decided");
    await ctx.db.patch(args.loanId, { status: args.decision });
    await ctx.scheduler.runAfter(0, internal.automation.notifyN8n, {
      loanId: args.loanId,
      event: `request_${args.decision}`,
    });
  },
});

export const markReturned = mutation({
  args: { loanId: v.id("loans") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const loan = await ctx.db.get(args.loanId);
    if (!loan) throw new Error("Loan not found");
    // Lender confirms return; borrower may also mark it returned.
    if (loan.lenderId !== user._id && loan.borrowerId !== user._id) {
      throw new Error("Not your loan");
    }
    if (loan.status !== "approved") throw new Error("Loan is not active");
    await ctx.db.patch(args.loanId, {
      status: "returned",
      returnedAt: Date.now(),
    });
    await ctx.scheduler.runAfter(0, internal.automation.notifyN8n, {
      loanId: args.loanId,
      event: "loan_returned",
    });
  },
});

/** Internal: data the n8n notification needs — minimal fields only. */
export const notificationPayload = internalMutation({
  args: { loanId: v.id("loans"), event: v.string() },
  handler: async (ctx, args) => {
    const loan = await ctx.db.get(args.loanId);
    if (!loan) return null;
    const tool = await ctx.db.get(loan.toolId);
    // Notify the lender about new requests; notify the borrower about
    // decisions/returns.
    const notifyUserId =
      args.event === "request_created" ? loan.lenderId : loan.borrowerId;
    const notifyUser = await ctx.db.get(notifyUserId);
    return {
      loanId: loan._id,
      event: args.event,
      toolName: tool?.name ?? "tool",
      status: loan.status,
      startDate: loan.startDate,
      endDate: loan.endDate,
      notifyName: notifyUser?.name.split(" ")[0] ?? "Neighbor",
      notifyEmail: notifyUser?.email ?? null,
    };
  },
});

/** Internal: log an automation event, idempotently. */
export const logActivity = internalMutation({
  args: {
    loanId: v.optional(v.id("loans")),
    type: v.string(),
    message: v.string(),
    idempotencyKey: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("automationActivity")
      .withIndex("by_idempotency_key", (q) =>
        q.eq("idempotencyKey", args.idempotencyKey),
      )
      .unique();
    if (existing) return { duplicate: true };
    await ctx.db.insert("automationActivity", args);
    return { duplicate: false };
  },
});
