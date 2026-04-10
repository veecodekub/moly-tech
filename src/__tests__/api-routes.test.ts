import { describe, it, expect, vi, beforeEach } from "vitest";
import { Hono } from "hono";

// Mock the database module before importing routes
vi.mock("@/db", () => {
  const mockDb = {
    query: {
      boards: {
        findMany: vi.fn(),
        findFirst: vi.fn(),
      },
      columns: {
        findMany: vi.fn(),
        findFirst: vi.fn(),
      },
      cards: {
        findMany: vi.fn(),
        findFirst: vi.fn(),
      },
    },
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
  return { db: mockDb };
});

// Mock the db/schema to avoid pg-core imports
vi.mock("@/db/schema", () => ({
  boards: { id: "boards.id", createdAt: "boards.createdAt" },
  columns: {
    id: "columns.id",
    boardId: "columns.boardId",
    position: "columns.position",
  },
  cards: {
    id: "cards.id",
    columnId: "cards.columnId",
    position: "cards.position",
  },
}));

// Mock drizzle-orm operators
vi.mock("drizzle-orm", () => ({
  eq: vi.fn((...args: unknown[]) => ({ type: "eq", args })),
  and: vi.fn((...args: unknown[]) => ({ type: "and", args })),
  gt: vi.fn((...args: unknown[]) => ({ type: "gt", args })),
  gte: vi.fn((...args: unknown[]) => ({ type: "gte", args })),
  lt: vi.fn((...args: unknown[]) => ({ type: "lt", args })),
  sql: vi.fn(),
  relations: vi.fn(),
}));

// We need to mock the app module to avoid the circular import,
// but still provide AppError
vi.mock("@/api/app", () => {
  class AppError extends Error {
    constructor(
      message: string,
      public status: number = 400
    ) {
      super(message);
      this.name = "AppError";
    }
  }
  return { AppError, app: {} };
});

import { db } from "@/db";
import { boardRoutes } from "@/api/routes/boards";
import { columnRoutes } from "@/api/routes/columns";
import { cardRoutes } from "@/api/routes/cards";

// Import the mocked AppError
const { AppError } = await import("@/api/app");

function createTestApp() {
  const app = new Hono();
  app.onError((err, c) => {
    if (err instanceof AppError) {
      return c.json(
        { error: err.message },
        (err as { status: number }).status as 400 | 404
      );
    }
    return c.json({ error: "Internal server error" }, 500);
  });
  app.route("/boards", boardRoutes);
  app.route("/columns", columnRoutes);
  app.route("/cards", cardRoutes);
  return app;
}

const mockBoard = {
  id: "board-1",
  title: "Test Board",
  description: "A test board",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const mockColumn = {
  id: "550e8400-e29b-41d4-a716-446655440001",
  boardId: "board-1",
  title: "To Do",
  position: 0,
  color: null,
  createdAt: new Date().toISOString(),
};

const mockCard = {
  id: "card-1",
  columnId: "550e8400-e29b-41d4-a716-446655440001",
  title: "Test Card",
  description: "A test card",
  priority: "medium",
  assignee: null,
  position: 0,
  dueDate: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe("Board Routes", () => {
  let app: Hono;

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp();
  });

  describe("GET /boards", () => {
    it("should return all boards", async () => {
      (db.query.boards.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([
        mockBoard,
      ]);

      const res = await app.request("/boards");
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data).toHaveLength(1);
      expect(data[0].title).toBe("Test Board");
    });

    it("should return empty array when no boards exist", async () => {
      (db.query.boards.findMany as ReturnType<typeof vi.fn>).mockResolvedValue(
        []
      );

      const res = await app.request("/boards");
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toEqual([]);
    });
  });

  describe("POST /boards", () => {
    it("should create a board with valid data", async () => {
      (db.insert as ReturnType<typeof vi.fn>).mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([mockBoard]),
        }),
      });

      const res = await app.request("/boards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Test Board" }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.title).toBe("Test Board");
    });

    it("should reject board creation with empty title", async () => {
      const res = await app.request("/boards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "" }),
      });

      expect(res.status).toBe(400);
    });
  });

  describe("GET /boards/:id", () => {
    it("should return board with columns and cards", async () => {
      const boardWithData = {
        ...mockBoard,
        columns: [{ ...mockColumn, cards: [mockCard] }],
      };
      (
        db.query.boards.findFirst as ReturnType<typeof vi.fn>
      ).mockResolvedValue(boardWithData);

      const res = await app.request("/boards/board-1");
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.title).toBe("Test Board");
      expect(data.columns).toHaveLength(1);
      expect(data.columns[0].cards).toHaveLength(1);
    });

    it("should return 404 when board not found", async () => {
      (
        db.query.boards.findFirst as ReturnType<typeof vi.fn>
      ).mockResolvedValue(null);

      const res = await app.request("/boards/nonexistent");
      expect(res.status).toBe(404);
    });
  });

  describe("PUT /boards/:id", () => {
    it("should update board with valid data", async () => {
      const updatedBoard = { ...mockBoard, title: "Updated Board" };
      (db.update as ReturnType<typeof vi.fn>).mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([updatedBoard]),
          }),
        }),
      });

      const res = await app.request("/boards/board-1", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Updated Board" }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.title).toBe("Updated Board");
    });

    it("should return 404 when updating nonexistent board", async () => {
      (db.update as ReturnType<typeof vi.fn>).mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([]),
          }),
        }),
      });

      const res = await app.request("/boards/nonexistent", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Updated" }),
      });

      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /boards/:id", () => {
    it("should delete an existing board", async () => {
      (db.delete as ReturnType<typeof vi.fn>).mockReturnValue({
        where: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([mockBoard]),
        }),
      });

      const res = await app.request("/boards/board-1", { method: "DELETE" });
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.message).toBe("Board deleted");
    });

    it("should return 404 when deleting nonexistent board", async () => {
      (db.delete as ReturnType<typeof vi.fn>).mockReturnValue({
        where: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([]),
        }),
      });

      const res = await app.request("/boards/nonexistent", {
        method: "DELETE",
      });
      expect(res.status).toBe(404);
    });
  });

  describe("POST /boards/:id/columns", () => {
    it("should create a column for an existing board", async () => {
      (
        db.query.boards.findFirst as ReturnType<typeof vi.fn>
      ).mockResolvedValue(mockBoard);
      (
        db.query.columns.findMany as ReturnType<typeof vi.fn>
      ).mockResolvedValue([]);
      (db.insert as ReturnType<typeof vi.fn>).mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([mockColumn]),
        }),
      });

      const res = await app.request("/boards/board-1/columns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "To Do" }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.title).toBe("To Do");
    });

    it("should return 404 when board does not exist", async () => {
      (
        db.query.boards.findFirst as ReturnType<typeof vi.fn>
      ).mockResolvedValue(null);

      const res = await app.request("/boards/nonexistent/columns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "To Do" }),
      });

      expect(res.status).toBe(404);
    });
  });
});

describe("Column Routes", () => {
  let app: Hono;

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp();
  });

  describe("PUT /columns/:id", () => {
    it("should update column with valid data", async () => {
      const updatedColumn = { ...mockColumn, title: "Done" };
      (db.update as ReturnType<typeof vi.fn>).mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([updatedColumn]),
          }),
        }),
      });

      const res = await app.request("/columns/col-1", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Done" }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.title).toBe("Done");
    });

    it("should return 404 when column not found", async () => {
      (db.update as ReturnType<typeof vi.fn>).mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([]),
          }),
        }),
      });

      const res = await app.request("/columns/nonexistent", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Done" }),
      });

      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /columns/:id", () => {
    it("should delete an existing column", async () => {
      (db.delete as ReturnType<typeof vi.fn>).mockReturnValue({
        where: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([mockColumn]),
        }),
      });

      const res = await app.request("/columns/col-1", { method: "DELETE" });
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.message).toBe("Column deleted");
    });

    it("should return 404 when column not found", async () => {
      (db.delete as ReturnType<typeof vi.fn>).mockReturnValue({
        where: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([]),
        }),
      });

      const res = await app.request("/columns/nonexistent", {
        method: "DELETE",
      });
      expect(res.status).toBe(404);
    });
  });
});

describe("Card Routes", () => {
  let app: Hono;

  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp();
  });

  describe("POST /cards/columns/:columnId/cards", () => {
    it("should create a card in an existing column", async () => {
      (
        db.query.columns.findFirst as ReturnType<typeof vi.fn>
      ).mockResolvedValue(mockColumn);
      (db.query.cards.findMany as ReturnType<typeof vi.fn>).mockResolvedValue(
        []
      );
      (db.insert as ReturnType<typeof vi.fn>).mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([mockCard]),
        }),
      });

      const res = await app.request("/cards/columns/col-1/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Test Card" }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.title).toBe("Test Card");
    });

    it("should return 404 when column not found", async () => {
      (
        db.query.columns.findFirst as ReturnType<typeof vi.fn>
      ).mockResolvedValue(null);

      const res = await app.request("/cards/columns/nonexistent/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Test Card" }),
      });

      expect(res.status).toBe(404);
    });

    it("should reject card with empty title", async () => {
      (
        db.query.columns.findFirst as ReturnType<typeof vi.fn>
      ).mockResolvedValue(mockColumn);

      const res = await app.request("/cards/columns/col-1/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "" }),
      });

      expect(res.status).toBe(400);
    });
  });

  describe("PUT /cards/:id", () => {
    it("should update a card", async () => {
      const updatedCard = { ...mockCard, title: "Updated Card" };
      (db.update as ReturnType<typeof vi.fn>).mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([updatedCard]),
          }),
        }),
      });

      const res = await app.request("/cards/card-1", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Updated Card" }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.title).toBe("Updated Card");
    });

    it("should return 404 when card not found", async () => {
      (db.update as ReturnType<typeof vi.fn>).mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([]),
          }),
        }),
      });

      const res = await app.request("/cards/nonexistent", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Updated" }),
      });

      expect(res.status).toBe(404);
    });
  });

  describe("PATCH /cards/:id/move", () => {
    it("should move a card within the same column", async () => {
      (db.query.cards.findFirst as ReturnType<typeof vi.fn>).mockResolvedValue(
        mockCard
      );
      (
        db.query.columns.findFirst as ReturnType<typeof vi.fn>
      ).mockResolvedValue(mockColumn);
      (db.update as ReturnType<typeof vi.fn>).mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([
              { ...mockCard, position: 2 },
            ]),
          }),
        }),
      });

      const res = await app.request("/cards/card-1/move", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          columnId: "550e8400-e29b-41d4-a716-446655440001",
          position: 2,
        }),
      });

      expect(res.status).toBe(200);
    });

    it("should move a card to a different column", async () => {
      const targetColumn = {
        ...mockColumn,
        id: "550e8400-e29b-41d4-a716-446655440002",
        title: "Done",
      };
      (db.query.cards.findFirst as ReturnType<typeof vi.fn>).mockResolvedValue(
        mockCard
      );
      (
        db.query.columns.findFirst as ReturnType<typeof vi.fn>
      ).mockResolvedValue(targetColumn);
      (db.update as ReturnType<typeof vi.fn>).mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([
              {
                ...mockCard,
                columnId: "550e8400-e29b-41d4-a716-446655440002",
                position: 0,
              },
            ]),
          }),
        }),
      });

      const res = await app.request("/cards/card-1/move", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          columnId: "550e8400-e29b-41d4-a716-446655440002",
          position: 0,
        }),
      });

      expect(res.status).toBe(200);
    });

    it("should return 404 when card not found", async () => {
      (db.query.cards.findFirst as ReturnType<typeof vi.fn>).mockResolvedValue(
        null
      );

      const res = await app.request("/cards/nonexistent/move", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          columnId: "550e8400-e29b-41d4-a716-446655440000",
          position: 0,
        }),
      });

      expect(res.status).toBe(404);
    });

    it("should return 404 when target column not found", async () => {
      (db.query.cards.findFirst as ReturnType<typeof vi.fn>).mockResolvedValue(
        mockCard
      );
      (
        db.query.columns.findFirst as ReturnType<typeof vi.fn>
      ).mockResolvedValue(null);

      const res = await app.request("/cards/card-1/move", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          columnId: "550e8400-e29b-41d4-a716-446655440000",
          position: 0,
        }),
      });

      expect(res.status).toBe(404);
    });

    it("should reject move with invalid columnId", async () => {
      const res = await app.request("/cards/card-1/move", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          columnId: "not-a-uuid",
          position: 0,
        }),
      });

      expect(res.status).toBe(400);
    });
  });

  describe("DELETE /cards/:id", () => {
    it("should delete a card and close position gap", async () => {
      (db.query.cards.findFirst as ReturnType<typeof vi.fn>).mockResolvedValue(
        mockCard
      );
      (db.delete as ReturnType<typeof vi.fn>).mockReturnValue({
        where: vi.fn().mockResolvedValue(undefined),
      });
      (db.update as ReturnType<typeof vi.fn>).mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue(undefined),
        }),
      });

      const res = await app.request("/cards/card-1", { method: "DELETE" });
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.message).toBe("Card deleted");
    });

    it("should return 404 when card not found", async () => {
      (db.query.cards.findFirst as ReturnType<typeof vi.fn>).mockResolvedValue(
        null
      );

      const res = await app.request("/cards/nonexistent", {
        method: "DELETE",
      });
      expect(res.status).toBe(404);
    });
  });
});
