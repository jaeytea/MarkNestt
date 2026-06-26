import { z } from "zod";

// ─────────────────────────────────────────────
// Resource Schemas
// ─────────────────────────────────────────────

export const CreateResourceSchema = z.object({
  url: z
    .string()
    .url("Must be a valid URL")
    .min(1, "URL is required"),

  title: z
    .string()
    .min(1, "Title is required")
    .max(500, "Title too long"),

  favicon: z.string().optional(),

  // Context is the most important field — why are you saving this?
  context: z
    .string()
    .min(5, "Context must be at least 5 characters — be specific about why you're saving this")
    .max(1000, "Context too long"),

  category: z
    .string()
    .min(1, "Category is required")
    .max(100, "Category name too long"),

  reminderAt: z
    .string()
    .datetime({ message: "reminderAt must be a valid ISO 8601 datetime" })
    .optional(),
});

export const UpdateResourceSchema = z.object({
  url: z.string().url().optional(),
  title: z.string().min(1).max(500).optional(),
  favicon: z.string().optional(),
  context: z.string().min(5).max(1000).optional(),
  category: z.string().min(1).max(100).optional(),
  reminderAt: z
    .string()
    .datetime()
    .nullable()
    .optional(),
  status: z.enum(["pending", "snoozed", "completed"]).optional(),
});

export const SnoozeResourceSchema = z.object({
  snoozeUntil: z
    .string()
    .datetime({ message: "snoozeUntil must be a valid ISO 8601 datetime" }),
});

export const CompleteResourceSchema = z.object({
  outcome: z.enum([
    "learned_something",
    "already_knew",
    "not_useful",
    "need_to_revisit",
  ]),
  note: z.string().max(2000).optional(),
});

// ─────────────────────────────────────────────
// Query Param Schemas
// ─────────────────────────────────────────────

export const ResourceQuerySchema = z.object({
  status: z.enum(["pending", "snoozed", "completed"]).optional(),
  category: z.string().optional(),
  search: z.string().optional(),
  sortBy: z.enum(["createdAt", "reminderAt", "category"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
});

// ─────────────────────────────────────────────
// Category Schemas
// ─────────────────────────────────────────────

export const CreateCategorySchema = z.object({
  name: z
    .string()
    .min(1, "Category name is required")
    .max(100, "Category name too long"),
});
