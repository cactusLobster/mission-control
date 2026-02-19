import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  tasks: defineTable({
    title: v.string(),
    description: v.string(),
    assignee: v.string(),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    status: v.union(
      v.literal("backlog"),
      v.literal("todo"),
      v.literal("in_progress"),
      v.literal("done")
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_status", ["status"]),

  content: defineTable({
    title: v.string(),
    description: v.string(),
    stage: v.union(
      v.literal("ideas"),
      v.literal("script"),
      v.literal("thumbnail"),
      v.literal("filming"),
      v.literal("published")
    ),
    script: v.string(),
    assignee: v.string(),
    tags: v.string(),
    imageUrl: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_stage", ["stage"]),

  mission: defineTable({
    mission: v.string(),
    updatedAt: v.number(),
  }),

  events: defineTable({
    title: v.string(),
    description: v.string(),
    startTime: v.string(),
    endTime: v.optional(v.string()),
    allDay: v.boolean(),
    color: v.string(),
    source: v.string(),
    createdAt: v.number(),
  }).index("by_start", ["startTime"]),
});
