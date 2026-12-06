import { z } from "zod";

export const projectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Project name must contain at least 3 characters")
      .max(80, "Project name cannot exceed 80 characters"),

    description: z
      .string()
      .max(1000, "Description cannot exceed 1000 characters")
      .optional()
      .default(""),

    status: z.enum([
      "planning",
      "active",
      "on-hold",
      "completed",
    ]),

    priority: z.enum(["low", "medium", "high"]),

    startDate: z.string().optional().default(""),

    dueDate: z.string().optional().default(""),
  })
  .superRefine((values, context) => {
    if (values.startDate && values.dueDate) {
      if (
        new Date(values.startDate) >
        new Date(values.dueDate)
      ) {
        context.addIssue({
          code: "custom",
          path: ["dueDate"],
          message: "Due date cannot be before the start date",
        });
      }
    }
  });