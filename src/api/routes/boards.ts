import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { boards, columns, cards } from "@/db/schema";
import { createBoardSchema, updateBoardSchema } from "@/db/validation";
import { AppError } from "../app";

export const boardRoutes = new Hono();

// GET /api/boards - list all boards
boardRoutes.get("/", async (c) => {
  const allBoards = await db.query.boards.findMany({
    orderBy: (boards, { desc }) => [desc(boards.createdAt)],
  });
  return c.json(allBoards);
});

// POST /api/boards - create board
boardRoutes.post("/", async (c) => {
  const body = await c.req.json();
  const parsed = createBoardSchema.safeParse(body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message);
  }

  const [board] = await db
    .insert(boards)
    .values({
      title: parsed.data.title,
      description: parsed.data.description ?? null,
    })
    .returning();

  return c.json(board, 201);
});

// GET /api/boards/:id - get board with columns and cards
boardRoutes.get("/:id", async (c) => {
  const id = c.req.param("id");

  const board = await db.query.boards.findFirst({
    where: eq(boards.id, id),
    with: {
      columns: {
        orderBy: (columns, { asc }) => [asc(columns.position)],
        with: {
          cards: {
            orderBy: (cards, { asc }) => [asc(cards.position)],
          },
        },
      },
    },
  });

  if (!board) {
    throw new AppError("Board not found", 404);
  }

  return c.json(board);
});

// PUT /api/boards/:id - update board
boardRoutes.put("/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();
  const parsed = updateBoardSchema.safeParse(body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message);
  }

  const [updated] = await db
    .update(boards)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(boards.id, id))
    .returning();

  if (!updated) {
    throw new AppError("Board not found", 404);
  }

  return c.json(updated);
});

// DELETE /api/boards/:id - delete board
boardRoutes.delete("/:id", async (c) => {
  const id = c.req.param("id");

  const [deleted] = await db
    .delete(boards)
    .where(eq(boards.id, id))
    .returning();

  if (!deleted) {
    throw new AppError("Board not found", 404);
  }

  return c.json({ message: "Board deleted" });
});

// POST /api/boards/:id/columns - create column
boardRoutes.post("/:id/columns", async (c) => {
  const boardId = c.req.param("id");
  const body = await c.req.json();

  // Verify board exists
  const board = await db.query.boards.findFirst({
    where: eq(boards.id, boardId),
  });
  if (!board) {
    throw new AppError("Board not found", 404);
  }

  const { createColumnSchema } = await import("@/db/validation");
  const parsed = createColumnSchema.safeParse(body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message);
  }

  // Auto-assign position if not provided
  let position = parsed.data.position;
  if (position === undefined) {
    const existing = await db.query.columns.findMany({
      where: eq(columns.boardId, boardId),
    });
    position = existing.length;
  }

  const [column] = await db
    .insert(columns)
    .values({
      boardId,
      title: parsed.data.title,
      position,
      color: parsed.data.color ?? null,
    })
    .returning();

  return c.json(column, 201);
});
