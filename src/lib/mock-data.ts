import type { KanbanBoard } from "./kanban-types"

export const mockBoard: KanbanBoard = {
  id: "board-1",
  title: "Project Board",
  columns: [
    {
      id: "col-backlog",
      title: "Backlog",
      cards: [
        {
          id: "card-1",
          title: "Research authentication solutions",
          description: "Compare OAuth providers and pick the best fit",
          priority: "low",
          assignee: { name: "Alice" },
          labels: ["research"],
        },
        {
          id: "card-2",
          title: "Design system audit",
          description: "Review and update design tokens",
          priority: "medium",
          assignee: { name: "Bob" },
        },
      ],
    },
    {
      id: "col-todo",
      title: "To Do",
      cards: [
        {
          id: "card-3",
          title: "Setup CI/CD pipeline",
          priority: "high",
          assignee: { name: "Charlie" },
          dueDate: "2026-04-15",
        },
        {
          id: "card-4",
          title: "Create API documentation",
          priority: "medium",
          labels: ["docs"],
        },
      ],
    },
    {
      id: "col-in-progress",
      title: "In Progress",
      cards: [
        {
          id: "card-5",
          title: "Implement user dashboard",
          description: "Build the main dashboard view with charts and stats",
          priority: "urgent",
          assignee: { name: "Alice" },
          dueDate: "2026-04-12",
          labels: ["feature"],
        },
      ],
    },
    {
      id: "col-review",
      title: "In Review",
      cards: [
        {
          id: "card-6",
          title: "Fix login redirect bug",
          priority: "high",
          assignee: { name: "Bob" },
          labels: ["bug"],
        },
      ],
    },
    {
      id: "col-done",
      title: "Done",
      cards: [
        {
          id: "card-7",
          title: "Project setup and scaffolding",
          priority: "none",
          assignee: { name: "Charlie" },
        },
      ],
    },
  ],
}
