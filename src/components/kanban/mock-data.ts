import type { KanbanColumnData } from "./types"

export const mockColumns: KanbanColumnData[] = [
  {
    id: "todo",
    title: "To Do",
    cards: [
      {
        id: "card-1",
        title: "Design landing page mockup",
        description: "Create wireframes and high-fidelity designs for the new landing page",
        priority: "high",
        assignee: { name: "Alice", avatar: "" },
        dueDate: "2026-04-15",
      },
      {
        id: "card-2",
        title: "Set up CI/CD pipeline",
        description: "Configure GitHub Actions for automated testing and deployment",
        priority: "medium",
        assignee: { name: "Bob", avatar: "" },
        dueDate: "2026-04-18",
      },
      {
        id: "card-3",
        title: "Fix critical auth bug",
        priority: "urgent",
        assignee: { name: "Charlie", avatar: "" },
        dueDate: "2026-04-12",
      },
    ],
  },
  {
    id: "in-progress",
    title: "In Progress",
    cards: [
      {
        id: "card-4",
        title: "Implement user dashboard",
        description: "Build the main dashboard with charts and activity feed",
        priority: "high",
        assignee: { name: "Alice", avatar: "" },
        dueDate: "2026-04-20",
      },
      {
        id: "card-5",
        title: "Write API documentation",
        priority: "low",
        assignee: { name: "David", avatar: "" },
      },
    ],
  },
  {
    id: "in-review",
    title: "In Review",
    cards: [
      {
        id: "card-6",
        title: "Add email notification system",
        description: "Integrate SendGrid for transactional emails",
        priority: "medium",
        assignee: { name: "Bob", avatar: "" },
        dueDate: "2026-04-14",
      },
    ],
  },
  {
    id: "done",
    title: "Done",
    cards: [
      {
        id: "card-7",
        title: "Project initial setup",
        description: "Set up Next.js project with TypeScript, Tailwind, and shadcn/ui",
        priority: "high",
        assignee: { name: "Charlie", avatar: "" },
      },
      {
        id: "card-8",
        title: "Database schema design",
        priority: "medium",
        assignee: { name: "David", avatar: "" },
      },
    ],
  },
]
