import { Hono } from "hono";
import { cors } from "hono/cors";
import { eq } from "drizzle-orm";
import { errorHandler, ApiError } from "@/api/middleware/error-handler";
import { db } from "@/db";
import { cards, columns } from "@/db/schema";
import { createCardSchema, uuidParamSchema } from "@/api/validators/kanban";
import boardsRoutes from "@/api/routes/boards";
import columnsRoutes from "@/api/routes/columns";
import cardsRoutes from "@/api/routes/cards";

const app = new Hono().basePath("/api");

// Global middleware
app.use("*", cors());
app.use("*", errorHandler);

// Mount routes
app.route("/boards", boardsRoutes);
app.route("/columns", columnsRoutes);
app.route("/cards", cardsRoutes);

// POST /api/columns/:columnId/cards - create card in a column
// This is a special route because it crosses the columns/cards boundary
app.post("/columns/:columnId/cards", async (c) => {
  const columnId = uuidParamSchema.parse(c.req.param("columnId"));
  const body = await c.req.json();
  const data = createCardSchema.parse(body);

  // Verify column exists
  const column = await db.query.columns.findFirst({
    where: eq(columns.id, columnId),
  });
  if (!column) {
    throw new ApiError(404, "Column not found");
  }

  // If no position specified, append to end
  let position = data.position;
  if (position === undefined) {
    const existingCards = await db.query.cards.findMany({
      where: eq(cards.columnId, columnId),
    });
    position = existingCards.length;
  }

  const [card] = await db
    .insert(cards)
    .values({
      ...data,
      columnId,
      position,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
    })
    .returning();

  return c.json(card, 201);
});

export default app;
