import { z } from "zod";

// Board schemas
export const createBoardSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().max(1000).nullable().optional(),
});

export const updateBoardSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().max(1000).nullable().optional(),
});

// Column schemas
export const createColumnSchema = z.object({
  title: z.string().min(1).max(255),
  position: z.number().int().min(0).optional(),
  color: z.string().max(50).nullable().optional(),
});

export const updateColumnSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  position: z.number().int().min(0).optional(),
  color: z.string().max(50).nullable().optional(),
});

// Card schemas
export const createCardSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().max(5000).nullable().optional(),
  priority: z.enum(["none", "low", "medium", "high", "urgent"]).optional(),
  assignee: z.string().max(255).nullable().optional(),
  position: z.number().int().min(0).optional(),
  dueDate: z.string().datetime().nullable().optional(),
});

export const updateCardSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().max(5000).nullable().optional(),
  priority: z.enum(["none", "low", "medium", "high", "urgent"]).optional(),
  assignee: z.string().max(255).nullable().optional(),
  dueDate: z.string().datetime().nullable().optional(),
});

export const moveCardSchema = z.object({
  columnId: z.string().uuid(),
  position: z.number().int().min(0),
});
