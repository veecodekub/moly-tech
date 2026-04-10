import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { KanbanBoard } from "@/components/kanban/kanban-board";
import type { KanbanColumnData } from "@/components/kanban/types";

// Mock @dnd-kit
vi.mock("@dnd-kit/core", () => ({
  DndContext: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  DragOverlay: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  PointerSensor: class {},
  KeyboardSensor: class {},
  closestCorners: vi.fn(),
  useSensor: () => ({}),
  useSensors: () => [],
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
  sortableKeyboardCoordinates: vi.fn(),
  arrayMove: vi.fn((arr: unknown[], from: number, to: number) => {
    const result = [...arr];
    const [item] = result.splice(from, 1);
    result.splice(to, 0, item);
    return result;
  }),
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

// Mock the CardDialog to simplify testing
vi.mock("@/components/kanban/card-dialog", () => ({
  CardDialog: () => null,
}));

// Mock the ScrollArea
vi.mock("@/components/ui/scroll-area", () => ({
  ScrollArea: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  ScrollBar: () => null,
}));

const initialColumns: KanbanColumnData[] = [
  {
    id: "todo",
    title: "To Do",
    cards: [
      {
        id: "card-1",
        title: "Design mockup",
        priority: "high",
        assignee: { name: "Alice" },
      },
    ],
  },
  {
    id: "in-progress",
    title: "In Progress",
    cards: [
      {
        id: "card-2",
        title: "Build API",
        priority: "medium",
      },
    ],
  },
  {
    id: "done",
    title: "Done",
    cards: [],
  },
];

describe("KanbanBoard", () => {
  it("should render all columns", () => {
    render(<KanbanBoard initialColumns={initialColumns} />);
    expect(screen.getByText("To Do")).toBeInTheDocument();
    expect(screen.getByText("In Progress")).toBeInTheDocument();
    expect(screen.getByText("Done")).toBeInTheDocument();
  });

  it("should render all cards across columns", () => {
    render(<KanbanBoard initialColumns={initialColumns} />);
    expect(screen.getByText("Design mockup")).toBeInTheDocument();
    expect(screen.getByText("Build API")).toBeInTheDocument();
  });

  it("should render Add card button for each column", () => {
    render(<KanbanBoard initialColumns={initialColumns} />);
    const addButtons = screen.getAllByText("Add card");
    expect(addButtons).toHaveLength(3);
  });

  it("should render Add Column button", () => {
    render(<KanbanBoard initialColumns={initialColumns} />);
    expect(screen.getByText("Add Column")).toBeInTheDocument();
  });

  it("should add a new column when Add Column is clicked", () => {
    render(<KanbanBoard initialColumns={initialColumns} />);
    fireEvent.click(screen.getByText("Add Column"));

    expect(screen.getByText("New Column")).toBeInTheDocument();
    const addButtons = screen.getAllByText("Add card");
    expect(addButtons).toHaveLength(4);
  });

  it("should render card counts for each column", () => {
    render(<KanbanBoard initialColumns={initialColumns} />);
    const ones = screen.getAllByText("1");
    expect(ones).toHaveLength(2); // To Do and In Progress each have 1 card
    expect(screen.getByText("0")).toBeInTheDocument(); // Done has 0
  });

  it("should render with empty columns array", () => {
    render(<KanbanBoard initialColumns={[]} />);
    expect(screen.getByText("Add Column")).toBeInTheDocument();
  });
});
