import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { boards, columns, cards } from "@/db/schema";
import {
  createBoardSchema,
  updateBoardSchema,
  uuidParamSchema,
} from "@/api/validators/kanban";
import { ApiError } from "@/api/middleware/error-handler";

const app = new Hono();

// GET /api/boards - list all boards
app.get("/", async (c) => {
  const allBoards = await db.query.boards.findMany({
    orderBy: (boards, { desc }) => [desc(boards.createdAt)],
  });
  return c.json(allBoards);
});

// POST /api/boards - create board
app.post("/", async (c) => {
  const body = await c.req.json();
  const data = createBoardSchema.parse(body);

  const [board] = await db
    .insert(boards)
    .values(data)
    .returning();

  return c.json(board, 201);
});

// GET /api/boards/:id - get board with columns and cards
app.get("/:id", async (c) => {
  const id = uuidParamSchema.parse(c.req.param("id"));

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
    throw new ApiError(404, "Board not found");
  }

  return c.json(board);
});

// PUT /api/boards/:id - update board
app.put("/:id", async (c) => {
  const id = uuidParamSchema.parse(c.req.param("id"));
  const body = await c.req.json();
  const data = updateBoardSchema.parse(body);

  const [board] = await db
    .update(boards)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(boards.id, id))
    .returning();

  if (!board) {
    throw new ApiError(404, "Board not found");
  }

  return c.json(board);
});

// DELETE /api/boards/:id - delete board
app.delete("/:id", async (c) => {
  const id = uuidParamSchema.parse(c.req.param("id"));

  const [board] = await db
    .delete(boards)
    .where(eq(boards.id, id))
    .returning();

  if (!board) {
    throw new ApiError(404, "Board not found");
  }

  return c.json({ message: "Board deleted" });
});

// POST /api/boards/:id/columns - create column in board
app.post("/:id/columns", async (c) => {
  const boardId = uuidParamSchema.parse(c.req.param("id"));
  const body = await c.req.json();

  const { createColumnSchema } = await import("@/api/validators/kanban");
  const data = createColumnSchema.parse(body);

  // Verify board exists
  const board = await db.query.boards.findFirst({
    where: eq(boards.id, boardId),
  });
  if (!board) {
    throw new ApiError(404, "Board not found");
  }

  // If no position specified, append to end
  let position = data.position;
  if (position === undefined) {
    const existingColumns = await db.query.columns.findMany({
      where: eq(columns.boardId, boardId),
    });
    position = existingColumns.length;
  }

  const [column] = await db
    .insert(columns)
    .values({ ...data, boardId, position })
    .returning();

  return c.json(column, 201);
});

export default app;
