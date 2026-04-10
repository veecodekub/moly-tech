import { Hono } from "hono";
import { eq, and, gt, gte, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { cards, columns } from "@/db/schema";
import { createCardSchema, updateCardSchema, moveCardSchema } from "@/db/validation";
import { AppError } from "../app";

export const cardRoutes = new Hono();

// POST /api/columns/:columnId/cards - create card
cardRoutes.post("/columns/:columnId/cards", async (c) => {
  const columnId = c.req.param("columnId");
  const body = await c.req.json();

  // Verify column exists
  const column = await db.query.columns.findFirst({
    where: eq(columns.id, columnId),
  });
  if (!column) {
    throw new AppError("Column not found", 404);
  }

  const parsed = createCardSchema.safeParse(body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message);
  }

  // Auto-assign position if not provided
  let position = parsed.data.position;
  if (position === undefined) {
    const existing = await db.query.cards.findMany({
      where: eq(cards.columnId, columnId),
    });
    position = existing.length;
  }

  const [card] = await db
    .insert(cards)
    .values({
      columnId,
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      priority: parsed.data.priority ?? "none",
      assignee: parsed.data.assignee ?? null,
      position,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
    })
    .returning();

  return c.json(card, 201);
});

// PUT /api/cards/:id - update card
cardRoutes.put("/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();
  const parsed = updateCardSchema.safeParse(body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message);
  }

  const updateData: Record<string, unknown> = { ...parsed.data, updatedAt: new Date() };
  if (parsed.data.dueDate !== undefined) {
    updateData.dueDate = parsed.data.dueDate ? new Date(parsed.data.dueDate) : null;
  }

  const [updated] = await db
    .update(cards)
    .set(updateData)
    .where(eq(cards.id, id))
    .returning();

  if (!updated) {
    throw new AppError("Card not found", 404);
  }

  return c.json(updated);
});

// PATCH /api/cards/:id/move - move card (drag-and-drop)
cardRoutes.patch("/:id/move", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();
  const parsed = moveCardSchema.safeParse(body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message);
  }

  // Verify card exists
  const card = await db.query.cards.findFirst({
    where: eq(cards.id, id),
  });
  if (!card) {
    throw new AppError("Card not found", 404);
  }

  // Verify target column exists
  const targetColumn = await db.query.columns.findFirst({
    where: eq(columns.id, parsed.data.columnId),
  });
  if (!targetColumn) {
    throw new AppError("Target column not found", 404);
  }

  const { columnId: newColumnId, position: newPosition } = parsed.data;
  const oldColumnId = card.columnId;
  const oldPosition = card.position;

  // Shift positions in old column (close gap)
  if (oldColumnId === newColumnId) {
    // Moving within the same column
    if (newPosition > oldPosition) {
      await db
        .update(cards)
        .set({ position: sql`${cards.position} - 1` })
        .where(
          and(
            eq(cards.columnId, oldColumnId),
            gt(cards.position, oldPosition),
            lt(cards.position, newPosition + 1),
          ),
        );
    } else if (newPosition < oldPosition) {
      await db
        .update(cards)
        .set({ position: sql`${cards.position} + 1` })
        .where(
          and(
            eq(cards.columnId, oldColumnId),
            gte(cards.position, newPosition),
            lt(cards.position, oldPosition),
          ),
        );
    }
  } else {
    // Moving to a different column - close gap in old column
    await db
      .update(cards)
      .set({ position: sql`${cards.position} - 1` })
      .where(and(eq(cards.columnId, oldColumnId), gt(cards.position, oldPosition)));

    // Make space in new column
    await db
      .update(cards)
      .set({ position: sql`${cards.position} + 1` })
      .where(and(eq(cards.columnId, newColumnId), gte(cards.position, newPosition)));
  }

  // Move the card
  const [moved] = await db
    .update(cards)
    .set({
      columnId: newColumnId,
      position: newPosition,
      updatedAt: new Date(),
    })
    .where(eq(cards.id, id))
    .returning();

  return c.json(moved);
});

// DELETE /api/cards/:id - delete card
cardRoutes.delete("/:id", async (c) => {
  const id = c.req.param("id");

  const card = await db.query.cards.findFirst({
    where: eq(cards.id, id),
  });
  if (!card) {
    throw new AppError("Card not found", 404);
  }

  await db.delete(cards).where(eq(cards.id, id));

  // Close the gap in positions
  await db
    .update(cards)
    .set({ position: sql`${cards.position} - 1` })
    .where(and(eq(cards.columnId, card.columnId), gt(cards.position, card.position)));

  return c.json({ message: "Card deleted" });
});
