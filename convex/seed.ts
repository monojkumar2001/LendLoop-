import { mutation } from "./_generated/server";
import { v } from "convex/values";

/**
 * Seed demo listings so the public page / live preview is not empty.
 * Guarded by SEED_SECRET (Convex env var). Run once from the Convex
 * dashboard or CLI, e.g.:
 *   npx convex run seed:seedDemoData '{"secret":"..."}'
 * Safe to re-run: it does nothing if tools already exist.
 */
export const seedDemoData = mutation({
  args: { secret: v.string() },
  handler: async (ctx, args) => {
    if (!process.env.SEED_SECRET || args.secret !== process.env.SEED_SECRET) {
      throw new Error("Invalid seed secret");
    }
    const existing = await ctx.db.query("tools").first();
    if (existing) return { seeded: false, reason: "tools already exist" };

    const demoLenderId = await ctx.db.insert("users", {
      clerkId: "demo-seed-lender",
      name: "Demo Neighbor",
      role: "user",
      trustedLender: true,
    });

    const demoTools = [
      ["Cordless drill", "power tools", "Good", "18V drill with two batteries and bit set."],
      ["Step ladder (6 ft)", "other", "Good", "Sturdy aluminium ladder, great for painting."],
      ["Hedge trimmer", "garden", "Very good", "Electric hedge trimmer, 60 cm blade."],
      ["Pressure washer", "cleaning", "Good", "140 bar, patio and driveway cleaning."],
      ["Stand mixer", "kitchen", "Excellent", "5L bowl, whisk and dough hook included."],
      ["4-person tent", "camping", "Good", "Waterproof, sets up in about 10 minutes."],
      ["Circular saw", "power tools", "Fair", "Works well; blade is a little worn."],
      ["Wheelbarrow", "garden", "Good", "85L galvanised wheelbarrow."],
    ] as const;

    for (const [name, category, condition, description] of demoTools) {
      await ctx.db.insert("tools", {
        ownerId: demoLenderId,
        name,
        category,
        condition,
        description,
        available: true,
      });
    }
    return { seeded: true, tools: demoTools.length };
  },
});
