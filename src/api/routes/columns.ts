import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { columns } from "@/db/schema";
import { updateColumnSchema } from "@/db/validation";
import { AppError } from "../app";

export const columnRoutes = new Hono();

// PUT /api/columns/:id - update column (title, position, color)
columnRoutes.put("/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();
  const parsed = updateColumnSchema.safeParse(body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message);
  }

  const [updated] = await db
    .update(columns)
    .set(parsed.data)
    .where(eq(columns.id, id))
    .returning();

  if (!updated) {
    throw new AppError("Column not found", 404);
  }

  return c.json(updated);
});

// DELETE /api/columns/:id - delete column
columnRoutes.delete("/:id", async (c) => {
  const id = c.req.param("id");

  const [deleted] = await db
    .delete(columns)
    .where(eq(columns.id, id))
    .returning();

  if (!deleted) {
    throw new AppError("Column not found", 404);
  }

  return c.json({ message: "Column deleted" });
});
