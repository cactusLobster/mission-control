import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: { stage: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (args.stage) {
      return await ctx.db
        .query("content")
        .withIndex("by_stage", (q) => q.eq("stage", args.stage as any))
        .order("desc")
        .collect();
    }
    return await ctx.db.query("content").order("desc").collect();
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    stage: v.optional(
      v.union(
        v.literal("ideas"),
        v.literal("script"),
        v.literal("thumbnail"),
        v.literal("filming"),
        v.literal("published")
      )
    ),
    script: v.optional(v.string()),
    assignee: v.optional(v.string()),
    tags: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const id = await ctx.db.insert("content", {
      title: args.title,
      description: args.description ?? "",
      stage: args.stage ?? "ideas",
      script: args.script ?? "",
      assignee: args.assignee ?? "",
      tags: args.tags ?? "",
      createdAt: now,
      updatedAt: now,
    });
    return await ctx.db.get(id);
  },
});

export const update = mutation({
  args: {
    id: v.id("content"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    stage: v.optional(
      v.union(
        v.literal("ideas"),
        v.literal("script"),
        v.literal("thumbnail"),
        v.literal("filming"),
        v.literal("published")
      )
    ),
    script: v.optional(v.string()),
    assignee: v.optional(v.string()),
    tags: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const updates: Record<string, any> = { updatedAt: Date.now() };
    for (const [k, val] of Object.entries(fields)) {
      if (val !== undefined) updates[k] = val;
    }
    await ctx.db.patch(id, updates);
    return await ctx.db.get(id);
  },
});

export const remove = mutation({
  args: { id: v.id("content") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
