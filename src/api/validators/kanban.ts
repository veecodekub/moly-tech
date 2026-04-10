import { z } from "zod";

// Board validators
export const createBoardSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().max(1000).optional(),
});

export const updateBoardSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().max(1000).nullable().optional(),
});

// Column validators
export const createColumnSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  position: z.number().int().min(0).optional(),
  color: z.string().max(50).optional(),
});

export const updateColumnSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  position: z.number().int().min(0).optional(),
  color: z.string().max(50).nullable().optional(),
});

// Card validators
const priorityEnum = z.enum(["low", "medium", "high", "urgent"]);

export const createCardSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().max(5000).optional(),
  priority: priorityEnum.optional(),
  assignee: z.string().max(255).optional(),
  position: z.number().int().min(0).optional(),
  dueDate: z.string().datetime().optional(),
});

export const updateCardSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().max(5000).nullable().optional(),
  priority: priorityEnum.optional(),
  assignee: z.string().max(255).nullable().optional(),
  position: z.number().int().min(0).optional(),
  dueDate: z.string().datetime().nullable().optional(),
});

export const moveCardSchema = z.object({
  columnId: z.string().uuid("Invalid column ID"),
  position: z.number().int().min(0),
});

// UUID param validator
export const uuidParamSchema = z.string().uuid("Invalid ID format");
