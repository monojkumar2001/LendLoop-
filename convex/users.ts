import { mutation, query } from "./_generated/server";
import { isAdminIdentity, requireUser } from "./lib";

/** Called by the client right after Clerk sign-in. Creates/refreshes the
 *  users row; role comes from the Clerk JWT claim or the env allowlist. */
export const ensureUser = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not signed in");
    const role = isAdminIdentity(identity) ? "admin" : "user";
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (existing) {
      if (existing.role !== role) {
        await ctx.db.patch(existing._id, { role });
      }
      return existing._id;
    }
    return await ctx.db.insert("users", {
      clerkId: identity.subject,
      name: identity.name ?? "Neighbor",
      email: identity.email,
      role,
      trustedLender: false,
    });
  },
});

export const me = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    return await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();
  },
});

export const myProfile = query({
  args: {},
  handler: async (ctx) => await requireUser(ctx),
});
