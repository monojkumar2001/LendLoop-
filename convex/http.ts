import { httpRouter } from "convex/server";
import { httpAction, internalMutation, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { verifySignature } from "./lib";

/**
 * n8n -> Convex endpoints (overdue-reminder workflow).
 * Both directions are HMAC-signed with N8N_SHARED_SECRET (Convex env var;
 * the same value lives in n8n credentials/env — never in workflow JSON).
 * Write-backs carry an idempotency key so n8n retries are safe.
 */

export const overdueLoans = internalQuery({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const approved = (
      await ctx.db
        .query("loans")
        .withIndex("by_status_end", (q) => q.eq("status", "approved"))
        .collect()
    ).filter((loan) => loan.endDate < now);
    // Minimal fields: only what the reminder message needs.
    return await Promise.all(
      approved.map(async (loan) => {
        const tool = await ctx.db.get(loan.toolId);
        const borrower = await ctx.db.get(loan.borrowerId);
        return {
          loanId: loan._id,
          toolName: tool?.name ?? "tool",
          dueDate: loan.endDate,
          borrowerName: borrower?.name.split(" ")[0] ?? "Neighbor",
          borrowerEmail: borrower?.email ?? null,
          reminderCount: loan.reminderCount,
        };
      }),
    );
  },
});

export const recordReminder = internalMutation({
  args: { loanId: v.id("loans"), idempotencyKey: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("automationActivity")
      .withIndex("by_idempotency_key", (q) =>
        q.eq("idempotencyKey", args.idempotencyKey),
      )
      .unique();
    if (existing) return { duplicate: true };

    const loan = await ctx.db.get(args.loanId);
    if (!loan) return { duplicate: false, missing: true };
    await ctx.db.patch(args.loanId, {
      reminderCount: loan.reminderCount + 1,
      lastReminderAt: Date.now(),
    });
    await ctx.db.insert("automationActivity", {
      loanId: args.loanId,
      type: "overdue_reminder",
      message: `Overdue reminder sent (reminder #${loan.reminderCount + 1})`,
      idempotencyKey: args.idempotencyKey,
    });
    return { duplicate: false };
  },
});

async function authorized(req: Request, body: string): Promise<boolean> {
  const secret = process.env.N8N_SHARED_SECRET;
  if (!secret) return false;
  return await verifySignature(
    secret,
    req.headers.get("x-lendloop-timestamp"),
    body,
    req.headers.get("x-lendloop-signature"),
  );
}

const http = httpRouter();

// GET /n8n/overdue-loans — n8n daily schedule fetches overdue loans.
// Signature is over `${timestamp}.` (empty body).
http.route({
  path: "/n8n/overdue-loans",
  method: "GET",
  handler: httpAction(async (ctx, req) => {
    if (!(await authorized(req, ""))) {
      return new Response("Unauthorized", { status: 401 });
    }
    const loans = await ctx.runQuery(internal.http.overdueLoans, {});
    return Response.json({ loans });
  }),
});

// POST /n8n/reminder-sent — idempotent write-back after n8n sends a reminder.
// Body: { loanId, idempotencyKey } (key e.g. `reminder:<loanId>:<yyyy-mm-dd>`)
http.route({
  path: "/n8n/reminder-sent",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const body = await req.text();
    if (!(await authorized(req, body))) {
      return new Response("Unauthorized", { status: 401 });
    }
    let parsed: { loanId?: string; idempotencyKey?: string };
    try {
      parsed = JSON.parse(body);
    } catch {
      return new Response("Bad JSON", { status: 400 });
    }
    if (!parsed.loanId || !parsed.idempotencyKey) {
      return new Response("loanId and idempotencyKey required", {
        status: 400,
      });
    }
    const result = await ctx.runMutation(internal.http.recordReminder, {
      loanId: parsed.loanId as never,
      idempotencyKey: parsed.idempotencyKey,
    });
    return Response.json(result);
  }),
});

export default http;
