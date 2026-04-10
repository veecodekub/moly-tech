import { describe, it, expect } from "vitest";
import {
  createBoardSchema,
  updateBoardSchema,
  createColumnSchema,
  updateColumnSchema,
  createCardSchema,
  updateCardSchema,
  moveCardSchema,
} from "@/db/validation";

describe("Board Validation Schemas", () => {
  describe("createBoardSchema", () => {
    it("should accept valid board data", () => {
      const result = createBoardSchema.safeParse({
        title: "My Board",
        description: "A test board",
      });
      expect(result.success).toBe(true);
    });

    it("should accept board without description", () => {
      const result = createBoardSchema.safeParse({ title: "My Board" });
      expect(result.success).toBe(true);
    });

    it("should accept null description", () => {
      const result = createBoardSchema.safeParse({
        title: "My Board",
        description: null,
      });
      expect(result.success).toBe(true);
    });

    it("should reject empty title", () => {
      const result = createBoardSchema.safeParse({ title: "" });
      expect(result.success).toBe(false);
    });

    it("should reject missing title", () => {
      const result = createBoardSchema.safeParse({});
      expect(result.success).toBe(false);
    });

    it("should reject title exceeding 255 characters", () => {
      const result = createBoardSchema.safeParse({ title: "a".repeat(256) });
      expect(result.success).toBe(false);
    });

    it("should reject description exceeding 1000 characters", () => {
      const result = createBoardSchema.safeParse({
        title: "Board",
        description: "a".repeat(1001),
      });
      expect(result.success).toBe(false);
    });
  });

  describe("updateBoardSchema", () => {
    it("should accept partial update with title only", () => {
      const result = updateBoardSchema.safeParse({ title: "Updated" });
      expect(result.success).toBe(true);
    });

    it("should accept partial update with description only", () => {
      const result = updateBoardSchema.safeParse({ description: "New desc" });
      expect(result.success).toBe(true);
    });

    it("should accept empty object", () => {
      const result = updateBoardSchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it("should reject empty title string", () => {
      const result = updateBoardSchema.safeParse({ title: "" });
      expect(result.success).toBe(false);
    });
  });
});

describe("Column Validation Schemas", () => {
  describe("createColumnSchema", () => {
    it("should accept valid column data", () => {
      const result = createColumnSchema.safeParse({
        title: "To Do",
        position: 0,
        color: null,
      });
      expect(result.success).toBe(true);
    });

    it("should accept column with only title", () => {
      const result = createColumnSchema.safeParse({ title: "To Do" });
      expect(result.success).toBe(true);
    });

    it("should reject empty title", () => {
      const result = createColumnSchema.safeParse({ title: "" });
      expect(result.success).toBe(false);
    });

    it("should reject negative position", () => {
      const result = createColumnSchema.safeParse({
        title: "To Do",
        position: -1,
      });
      expect(result.success).toBe(false);
    });

    it("should accept null color", () => {
      const result = createColumnSchema.safeParse({
        title: "To Do",
        color: null,
      });
      expect(result.success).toBe(true);
    });
  });

  describe("updateColumnSchema", () => {
    it("should accept partial update", () => {
      const result = updateColumnSchema.safeParse({ title: "Done" });
      expect(result.success).toBe(true);
    });

    it("should accept position update", () => {
      const result = updateColumnSchema.safeParse({ position: 3 });
      expect(result.success).toBe(true);
    });

    it("should accept empty object", () => {
      const result = updateColumnSchema.safeParse({});
      expect(result.success).toBe(true);
    });
  });
});

describe("Card Validation Schemas", () => {
  describe("createCardSchema", () => {
    it("should accept valid card data", () => {
      const result = createCardSchema.safeParse({
        title: "Fix bug",
        description: "Fix the login bug",
        priority: "high",
        assignee: "Alice",
        position: 0,
      });
      expect(result.success).toBe(true);
    });

    it("should accept card with only title", () => {
      const result = createCardSchema.safeParse({ title: "Fix bug" });
      expect(result.success).toBe(true);
    });

    it("should reject empty title", () => {
      const result = createCardSchema.safeParse({ title: "" });
      expect(result.success).toBe(false);
    });

    it("should accept all priority values", () => {
      for (const priority of ["none", "low", "medium", "high", "urgent"]) {
        const result = createCardSchema.safeParse({
          title: "Task",
          priority,
        });
        expect(result.success).toBe(true);
      }
    });

    it("should reject invalid priority", () => {
      const result = createCardSchema.safeParse({
        title: "Task",
        priority: "critical",
      });
      expect(result.success).toBe(false);
    });

    it("should accept valid ISO datetime for dueDate", () => {
      const result = createCardSchema.safeParse({
        title: "Task",
        dueDate: "2026-04-15T00:00:00.000Z",
      });
      expect(result.success).toBe(true);
    });

    it("should reject invalid dueDate format", () => {
      const result = createCardSchema.safeParse({
        title: "Task",
        dueDate: "not-a-date",
      });
      expect(result.success).toBe(false);
    });

    it("should accept null dueDate", () => {
      const result = createCardSchema.safeParse({
        title: "Task",
        dueDate: null,
      });
      expect(result.success).toBe(true);
    });

    it("should reject description exceeding 5000 characters", () => {
      const result = createCardSchema.safeParse({
        title: "Task",
        description: "a".repeat(5001),
      });
      expect(result.success).toBe(false);
    });
  });

  describe("updateCardSchema", () => {
    it("should accept partial update", () => {
      const result = updateCardSchema.safeParse({ title: "Updated task" });
      expect(result.success).toBe(true);
    });

    it("should accept empty object", () => {
      const result = updateCardSchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it("should accept priority change", () => {
      const result = updateCardSchema.safeParse({ priority: "urgent" });
      expect(result.success).toBe(true);
    });

    it("should accept null assignee", () => {
      const result = updateCardSchema.safeParse({ assignee: null });
      expect(result.success).toBe(true);
    });
  });

  describe("moveCardSchema", () => {
    it("should accept valid move data", () => {
      const result = moveCardSchema.safeParse({
        columnId: "550e8400-e29b-41d4-a716-446655440000",
        position: 0,
      });
      expect(result.success).toBe(true);
    });

    it("should reject invalid UUID for columnId", () => {
      const result = moveCardSchema.safeParse({
        columnId: "not-a-uuid",
        position: 0,
      });
      expect(result.success).toBe(false);
    });

    it("should reject negative position", () => {
      const result = moveCardSchema.safeParse({
        columnId: "550e8400-e29b-41d4-a716-446655440000",
        position: -1,
      });
      expect(result.success).toBe(false);
    });

    it("should reject missing columnId", () => {
      const result = moveCardSchema.safeParse({ position: 0 });
      expect(result.success).toBe(false);
    });

    it("should reject missing position", () => {
      const result = moveCardSchema.safeParse({
        columnId: "550e8400-e29b-41d4-a716-446655440000",
      });
      expect(result.success).toBe(false);
    });

    it("should reject non-integer position", () => {
      const result = moveCardSchema.safeParse({
        columnId: "550e8400-e29b-41d4-a716-446655440000",
        position: 1.5,
      });
      expect(result.success).toBe(false);
    });
  });
});
