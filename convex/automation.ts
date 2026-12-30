import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { signPayload } from "./lib";

/**
 * Convex -> n8n: request notification webhook.
 * Payload is HMAC-SHA256 signed (`x-lendloop-signature` over
 * `${timestamp}.${body}`); the n8n workflow verifies it before acting.
 * Only the fields the notification needs are sent (data minimisation).
 * If N8N_WEBHOOK_URL / N8N_SHARED_SECRET are not configured, the event is
 * logged as a mock notification so the UI activity feed still works.
 */
export const notifyN8n = internalAction({
  args: { loanId: v.id("loans"), event: v.string() },
  handler: async (ctx, args) => {
    const payload = await ctx.runMutation(
      internal.loans.notificationPayload,
      args,
    );
    if (!payload) return;

    const idempotencyKey = `${args.loanId}:${args.event}`;
    const url = process.env.N8N_WEBHOOK_URL;
    const secret = process.env.N8N_SHARED_SECRET;

    if (!url || !secret) {
      await ctx.runMutation(internal.loans.logActivity, {
        loanId: args.loanId,
        type: "request_notification",
        message: `Mock notification (${args.event}) for ${payload.toolName} — n8n not configured`,
        idempotencyKey,
      });
      return;
    }

    const body = JSON.stringify({ ...payload, idempotencyKey });
    const timestamp = String(Date.now());
    const signature = await signPayload(secret, timestamp, body);

    let message: string;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-lendloop-timestamp": timestamp,
          "x-lendloop-signature": signature,
        },
        body,
      });
      message = res.ok
        ? `Notification sent to n8n (${args.event}) for ${payload.toolName}`
        : `n8n webhook failed (${res.status}) for ${args.event}`;
    } catch (err) {
      message = `n8n webhook error for ${args.event}: ${String(err)}`;
    }

    await ctx.runMutation(internal.loans.logActivity, {
      loanId: args.loanId,
      type: "request_notification",
      message,
      idempotencyKey,
    });
  },
});
