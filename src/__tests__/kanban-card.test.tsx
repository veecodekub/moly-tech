import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { KanbanCard } from "@/components/kanban/kanban-card";
import type { KanbanCardData } from "@/components/kanban/types";

// Mock @dnd-kit/sortable
vi.mock("@dnd-kit/sortable", () => ({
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

const baseCard: KanbanCardData = {
  id: "card-1",
  title: "Fix login bug",
  priority: "high",
};

describe("KanbanCard", () => {
  it("should render card title", () => {
    render(<KanbanCard card={baseCard} />);
    expect(screen.getByText("Fix login bug")).toBeInTheDocument();
  });

  it("should render priority badge", () => {
    render(<KanbanCard card={baseCard} />);
    expect(screen.getByText("High")).toBeInTheDocument();
  });

  it("should render description when provided", () => {
    const card: KanbanCardData = {
      ...baseCard,
      description: "This is a critical bug",
    };
    render(<KanbanCard card={card} />);
    expect(screen.getByText("This is a critical bug")).toBeInTheDocument();
  });

  it("should not render description when not provided", () => {
    render(<KanbanCard card={baseCard} />);
    expect(
      screen.queryByText("This is a critical bug")
    ).not.toBeInTheDocument();
  });

  it("should render assignee avatar when provided", () => {
    const card: KanbanCardData = {
      ...baseCard,
      assignee: { name: "Alice" },
    };
    render(<KanbanCard card={card} />);
    expect(screen.getByText("A")).toBeInTheDocument();
  });

  it("should render due date when provided", () => {
    const card: KanbanCardData = {
      ...baseCard,
      dueDate: "2026-04-15",
    };
    render(<KanbanCard card={card} />);
    expect(screen.getByText(/Apr/)).toBeInTheDocument();
  });

  it("should call onEdit when clicked", () => {
    const onEdit = vi.fn();
    render(<KanbanCard card={baseCard} onEdit={onEdit} />);
    fireEvent.click(screen.getByRole("button", { name: /Card: Fix login bug/ }));
    expect(onEdit).toHaveBeenCalledWith(baseCard);
  });

  it("should call onEdit on Enter key press", () => {
    const onEdit = vi.fn();
    render(<KanbanCard card={baseCard} onEdit={onEdit} />);
    const cardEl = screen.getByRole("button", { name: /Card: Fix login bug/ });
    fireEvent.keyDown(cardEl, { key: "Enter" });
    expect(onEdit).toHaveBeenCalledWith(baseCard);
  });

  it("should call onEdit on Space key press", () => {
    const onEdit = vi.fn();
    render(<KanbanCard card={baseCard} onEdit={onEdit} />);
    const cardEl = screen.getByRole("button", { name: /Card: Fix login bug/ });
    fireEvent.keyDown(cardEl, { key: " " });
    expect(onEdit).toHaveBeenCalledWith(baseCard);
  });

  it("should have correct aria-label", () => {
    render(<KanbanCard card={baseCard} />);
    expect(
      screen.getByRole("button", { name: "Card: Fix login bug" })
    ).toBeInTheDocument();
  });

  it("should render all priority levels correctly", () => {
    const priorities = ["urgent", "high", "medium", "low"] as const;
    const labels = ["Urgent", "High", "Medium", "Low"];

    priorities.forEach((priority, i) => {
      const card: KanbanCardData = { ...baseCard, id: `card-${i}`, priority };
      const { unmount } = render(<KanbanCard card={card} />);
      expect(screen.getByText(labels[i])).toBeInTheDocument();
      unmount();
    });
  });
});
