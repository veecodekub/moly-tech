import type { Context, Next } from "hono";
import { ZodError } from "zod";

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function errorHandler(c: Context, next: Next) {
  try {
    await next();
  } catch (err) {
    if (err instanceof ApiError) {
      return c.json({ error: err.message }, err.statusCode as 400);
    }

    if (err instanceof ZodError) {
      return c.json(
        {
          error: "Validation failed",
          details: err.issues.map((i) => ({
            path: i.path.join("."),
            message: i.message,
          })),
        },
        400,
      );
    }

    console.error("Unhandled error:", err);
    return c.json({ error: "Internal server error" }, 500);
  }
}
