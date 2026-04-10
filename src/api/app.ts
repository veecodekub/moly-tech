import { Hono } from "hono";
import { cors } from "hono/cors";
import { boardRoutes } from "./routes/boards";
import { columnRoutes } from "./routes/columns";
import { cardRoutes } from "./routes/cards";

const app = new Hono().basePath("/api");

// Middleware
app.use("*", cors());

// Error handler
app.onError((err, c) => {
  console.error(err);
  if (err instanceof AppError) {
    return c.json({ error: err.message }, err.status as 400 | 404 | 409);
  }
  return c.json({ error: "Internal server error" }, 500);
});

// Routes
app.route("/boards", boardRoutes);
app.route("/columns", columnRoutes);
app.route("/cards", cardRoutes);

export { app };

// Custom error class
export class AppError extends Error {
  constructor(
    message: string,
    public status: number = 400,
  ) {
    super(message);
    this.name = "AppError";
  }
}
