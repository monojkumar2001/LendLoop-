import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin, requireUser } from "./lib";

/**
 * Public, signed-out list. Data minimisation: name + category only —
 * no owner name, no email, no description details beyond availability.
 */
export const listPublic = query({
  args: {},
  handler: async (ctx) => {
    const tools = await ctx.db.query("tools").collect();
    return tools
      .filter((t) => t.available)
      .map((t) => ({ _id: t._id, name: t.name, category: t.category }));
  },
});

/** Signed-in list with availability + category filter. Owner shown by
 *  first name only; trusted-lender badge included. */
export const listAll = query({
  args: { category: v.optional(v.string()) },
  handler: async (ctx, args) => {
    await requireUser(ctx);
    const tools = args.category
      ? await ctx.db
          .query("tools")
          .withIndex("by_category", (q) => q.eq("category", args.category!))
          .collect()
      : await ctx.db.query("tools").collect();

    const activeLoans = await ctx.db
      .query("loans")
      .withIndex("by_status_end", (q) => q.eq("status", "approved"))
      .collect();
    const onLoan = new Set(activeLoans.map((l) => l.toolId));

    return await Promise.all(
      tools.map(async (t) => {
        const owner = await ctx.db.get(t.ownerId);
        return {
          ...t,
          ownerName: owner?.name.split(" ")[0] ?? "Neighbor",
          ownerTrusted: owner?.trustedLender ?? false,
          status: !t.available
            ? "paused"
            : onLoan.has(t._id)
              ? "on loan"
              : "available",
        };
      }),
    );
  },
});

export const myListings = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    return await ctx.db
      .query("tools")
      .withIndex("by_owner", (q) => q.eq("ownerId", user._id))
      .collect();
  },
});

const toolFields = {
  name: v.string(),
  category: v.string(),
  condition: v.string(),
  description: v.string(),
};

export const create = mutation({
  args: toolFields,
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    return await ctx.db.insert("tools", {
      ...args,
      ownerId: user._id,
      available: true,
    });
  },
});

export const update = mutation({
  args: { toolId: v.id("tools"), ...toolFields, available: v.boolean() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const tool = await ctx.db.get(args.toolId);
    if (!tool) throw new Error("Tool not found");
    if (tool.ownerId !== user._id) throw new Error("Not your listing");
    const { toolId, ...fields } = args;
    await ctx.db.patch(toolId, fields);
  },
});

export const remove = mutation({
  args: { toolId: v.id("tools") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const tool = await ctx.db.get(args.toolId);
    if (!tool) throw new Error("Tool not found");
    // Owner can delete own listing; admin can remove any listing.
    if (tool.ownerId !== user._id && user.role !== "admin") {
      throw new Error("Not allowed");
    }
    await ctx.db.delete(args.toolId);
  },
});

/** Admin: mark/unmark a lender as Trusted Lender. */
export const setTrustedLender = mutation({
  args: { userId: v.id("users"), trusted: v.boolean() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.patch(args.userId, { trustedLender: args.trusted });
  },
});

/** Admin: all users (for the trusted-lender control). */
export const listUsersAdmin = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const users = await ctx.db.query("users").collect();
    // Admin view still avoids exposing emails in the UI payload.
    return users.map(({ email: _email, ...rest }) => rest);
  },
});
