import { z } from "zod";

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must contain at least 3 characters")
    .max(100, "Title cannot exceed 100 characters"),

  description: z
    .string()
    .max(1000, "Description cannot exceed 1000 characters")
    .optional()
    .default(""),

  priority: z.enum(["low", "medium", "high"]),

  status: z.enum([
    "todo",
    "in-progress",
    "completed",
  ]),

  dueDate: z.string().optional().default(""),

  project: z.string().optional().default(""),
});