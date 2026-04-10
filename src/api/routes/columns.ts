import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { columns } from "@/db/schema";
import { updateColumnSchema, uuidParamSchema } from "@/api/validators/kanban";
import { ApiError } from "@/api/middleware/error-handler";

const app = new Hono();

// PUT /api/columns/:id - update column (title, position)
app.put("/:id", async (c) => {
  const id = uuidParamSchema.parse(c.req.param("id"));
  const body = await c.req.json();
  const data = updateColumnSchema.parse(body);

  const [column] = await db
    .update(columns)
    .set(data)
    .where(eq(columns.id, id))
    .returning();

  if (!column) {
    throw new ApiError(404, "Column not found");
  }

  return c.json(column);
});

// DELETE /api/columns/:id - delete column
app.delete("/:id", async (c) => {
  const id = uuidParamSchema.parse(c.req.param("id"));

  const [column] = await db
    .delete(columns)
    .where(eq(columns.id, id))
    .returning();

  if (!column) {
    throw new ApiError(404, "Column not found");
  }

  return c.json({ message: "Column deleted" });
});

export default app;
