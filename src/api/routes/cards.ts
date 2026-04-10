import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { cards, columns } from "@/db/schema";
import {
  createCardSchema,
  updateCardSchema,
  moveCardSchema,
  uuidParamSchema,
} from "@/api/validators/kanban";
import { ApiError } from "@/api/middleware/error-handler";

const app = new Hono();

// POST /api/columns/:columnId/cards - create card in column
// Note: This is mounted under /cards but the column route is handled in the main app
app.post("/", async (c) => {
  // This handler is used when mounted at /api/columns/:columnId/cards
  // The columnId comes from the parent route
  throw new ApiError(400, "Use POST /api/columns/:columnId/cards instead");
});

// PUT /api/cards/:id - update card
app.put("/:id", async (c) => {
  const id = uuidParamSchema.parse(c.req.param("id"));
  const body = await c.req.json();
  const data = updateCardSchema.parse(body);

  const updateData: Record<string, unknown> = { ...data, updatedAt: new Date() };
  if (data.dueDate !== undefined) {
    updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
  }

  const [card] = await db
    .update(cards)
    .set(updateData)
    .where(eq(cards.id, id))
    .returning();

  if (!card) {
    throw new ApiError(404, "Card not found");
  }

  return c.json(card);
});

// PATCH /api/cards/:id/move - move card (change column + position for drag-and-drop)
app.patch("/:id/move", async (c) => {
  const id = uuidParamSchema.parse(c.req.param("id"));
  const body = await c.req.json();
  const { columnId, position } = moveCardSchema.parse(body);

  // Verify card exists
  const existingCard = await db.query.cards.findFirst({
    where: eq(cards.id, id),
  });
  if (!existingCard) {
    throw new ApiError(404, "Card not found");
  }

  // Verify target column exists
  const targetColumn = await db.query.columns.findFirst({
    where: eq(columns.id, columnId),
  });
  if (!targetColumn) {
    throw new ApiError(404, "Target column not found");
  }

  const [card] = await db
    .update(cards)
    .set({ columnId, position, updatedAt: new Date() })
    .where(eq(cards.id, id))
    .returning();

  return c.json(card);
});

// DELETE /api/cards/:id - delete card
app.delete("/:id", async (c) => {
  const id = uuidParamSchema.parse(c.req.param("id"));

  const [card] = await db
    .delete(cards)
    .where(eq(cards.id, id))
    .returning();

  if (!card) {
    throw new ApiError(404, "Card not found");
  }

  return c.json({ message: "Card deleted" });
});

export default app;
