import { z } from "zod";

// Board validations
export const createBoardSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().max(5000).nullable().optional(),
});

export const updateBoardSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().max(5000).nullable().optional(),
});

// Column validations
export const createColumnSchema = z.object({
  boardId: z.string().uuid("Invalid board ID"),
  title: z.string().min(1, "Title is required").max(255),
  position: z.number().int().min(0).optional(),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Color must be a valid hex color")
    .nullable()
    .optional(),
});

export const updateColumnSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  position: z.number().int().min(0).optional(),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Color must be a valid hex color")
    .nullable()
    .optional(),
});

// Card validations
const priorityValues = ["none", "low", "medium", "high", "urgent"] as const;

export const createCardSchema = z.object({
  columnId: z.string().uuid("Invalid column ID"),
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().max(10000).nullable().optional(),
  priority: z.enum(priorityValues).optional().default("none"),
  assignee: z.string().max(255).nullable().optional(),
  position: z.number().int().min(0).optional(),
  dueDate: z.coerce.date().nullable().optional(),
});

export const updateCardSchema = z.object({
  columnId: z.string().uuid("Invalid column ID").optional(),
  title: z.string().min(1).max(255).optional(),
  description: z.string().max(10000).nullable().optional(),
  priority: z.enum(priorityValues).optional(),
  assignee: z.string().max(255).nullable().optional(),
  position: z.number().int().min(0).optional(),
  dueDate: z.coerce.date().nullable().optional(),
});

// Type exports
export type CreateBoard = z.infer<typeof createBoardSchema>;
export type UpdateBoard = z.infer<typeof updateBoardSchema>;
export type CreateColumn = z.infer<typeof createColumnSchema>;
export type UpdateColumn = z.infer<typeof updateColumnSchema>;
export type CreateCard = z.infer<typeof createCardSchema>;
export type UpdateCard = z.infer<typeof updateCardSchema>;
