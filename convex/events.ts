import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("events")
      .withIndex("by_start")
      .order("asc")
      .collect();
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    startTime: v.string(),
    endTime: v.optional(v.string()),
    allDay: v.optional(v.boolean()),
    color: v.optional(v.string()),
    source: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const id = await ctx.db.insert("events", {
      title: args.title,
      description: args.description ?? "",
      startTime: args.startTime,
      endTime: args.endTime,
      allDay: args.allDay ?? false,
      color: args.color ?? "#00d4ff",
      source: args.source ?? "manual",
      createdAt: now,
    });
    return await ctx.db.get(id);
  },
});

export const remove = mutation({
  args: { id: v.id("events") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
