import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { KanbanColumn } from "@/components/kanban/kanban-column";
import type { KanbanColumnData } from "@/components/kanban/types";

// Mock @dnd-kit
vi.mock("@dnd-kit/core", () => ({
  useDroppable: () => ({
    setNodeRef: vi.fn(),
    isOver: false,
  }),
}));

vi.mock("@dnd-kit/sortable", () => ({
  SortableContext: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  verticalListSortingStrategy: {},
  useSortable: () => ({
    attributes: {},
    listeners: {},
    setNodeRef: vi.fn(),
    transform: null,
    transition: null,
    isDragging: false,
  }),
}));

vi.mock("@dnd-kit/utilities", () => ({
  CSS: {
    Transform: {
      toString: () => null,
    },
  },
}));

const emptyColumn: KanbanColumnData = {
  id: "col-1",
  title: "To Do",
  cards: [],
};

const columnWithCards: KanbanColumnData = {
  id: "col-2",
  title: "In Progress",
  cards: [
    {
      id: "card-1",
      title: "Task One",
      priority: "high",
    },
    {
      id: "card-2",
      title: "Task Two",
      priority: "low",
    },
  ],
};

describe("KanbanColumn", () => {
  it("should render column title", () => {
    render(<KanbanColumn column={emptyColumn} />);
    expect(screen.getByText("To Do")).toBeInTheDocument();
  });

  it("should render card count", () => {
    render(<KanbanColumn column={emptyColumn} />);
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("should render correct card count when column has cards", () => {
    render(<KanbanColumn column={columnWithCards} />);
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("should render all cards in the column", () => {
    render(<KanbanColumn column={columnWithCards} />);
    expect(screen.getByText("Task One")).toBeInTheDocument();
    expect(screen.getByText("Task Two")).toBeInTheDocument();
  });

  it("should have accessible list role", () => {
    render(<KanbanColumn column={columnWithCards} />);
    expect(
      screen.getByRole("list", { name: /In Progress column/ })
    ).toBeInTheDocument();
  });

  it("should render list items for each card", () => {
    render(<KanbanColumn column={columnWithCards} />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
  });
});
