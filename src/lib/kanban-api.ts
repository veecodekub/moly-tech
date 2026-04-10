import type {
  Board,
  Card,
  Column,
  CreateCardInput,
  CreateColumnInput,
  MoveCardInput,
  UpdateCardInput,
} from "@/types/kanban";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

// ─── Mock Data ───────────────────────────────────────────────────────────────

const MOCK_BOARD: Board = {
  id: "board-1",
  title: "Project Board",
  description: "Main project kanban board",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  columns: [
    {
      id: "col-todo",
      title: "To Do",
      position: 0,
      boardId: "board-1",
      cards: [
        {
          id: "card-1",
          title: "Design system setup",
          description: "Set up design tokens and component library",
          priority: "high",
          assignee: "Alice",
          columnId: "col-todo",
          position: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "card-2",
          title: "API documentation",
          description: "Write OpenAPI specs for all endpoints",
          priority: "medium",
          assignee: "Bob",
          columnId: "col-todo",
          position: 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
    },
    {
      id: "col-progress",
      title: "In Progress",
      position: 1,
      boardId: "board-1",
      cards: [
        {
          id: "card-3",
          title: "User authentication",
          description: "Implement login and registration flow",
          priority: "urgent",
          assignee: "Charlie",
          columnId: "col-progress",
          position: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
    },
    {
      id: "col-review",
      title: "In Review",
      position: 2,
      boardId: "board-1",
      cards: [
        {
          id: "card-4",
          title: "Landing page redesign",
          description: "Update hero section and services layout",
          priority: "low",
          assignee: "Diana",
          columnId: "col-review",
          position: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
    },
    {
      id: "col-done",
      title: "Done",
      position: 3,
      boardId: "board-1",
      cards: [
        {
          id: "card-5",
          title: "Project setup",
          description: "Initialize Next.js project with TypeScript",
          priority: "none",
          assignee: "Alice",
          columnId: "col-done",
          position: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
    },
  ],
};

function useMockApi(): boolean {
  return !API_BASE;
}

// ─── API Functions ───────────────────────────────────────────────────────────

export async function fetchBoard(boardId: string): Promise<Board> {
  if (useMockApi()) {
    return structuredClone(MOCK_BOARD);
  }
  const res = await fetch(`${API_BASE}/api/boards/${boardId}`, {
    next: { tags: [`board-${boardId}`] },
  });
  if (!res.ok) throw new Error(`Failed to fetch board: ${res.statusText}`);
  return res.json();
}

export async function fetchBoards(): Promise<Board[]> {
  if (useMockApi()) {
    return [structuredClone(MOCK_BOARD)];
  }
  const res = await fetch(`${API_BASE}/api/boards`);
  if (!res.ok) throw new Error(`Failed to fetch boards: ${res.statusText}`);
  return res.json();
}

export async function createCard(
  columnId: string,
  input: CreateCardInput
): Promise<Card> {
  if (useMockApi()) {
    return {
      id: `card-${Date.now()}`,
      ...input,
      columnId,
      position: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }
  const res = await fetch(`${API_BASE}/api/columns/${columnId}/cards`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`Failed to create card: ${res.statusText}`);
  return res.json();
}

export async function updateCard(
  cardId: string,
  input: UpdateCardInput
): Promise<Card> {
  if (useMockApi()) {
    return {
      id: cardId,
      title: input.title ?? "Updated Card",
      priority: input.priority ?? "none",
      columnId: "",
      position: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...input,
    } as Card;
  }
  const res = await fetch(`${API_BASE}/api/cards/${cardId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`Failed to update card: ${res.statusText}`);
  return res.json();
}

export async function moveCard(
  cardId: string,
  input: MoveCardInput
): Promise<void> {
  if (useMockApi()) return;
  const res = await fetch(`${API_BASE}/api/cards/${cardId}/move`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`Failed to move card: ${res.statusText}`);
}

export async function deleteCard(cardId: string): Promise<void> {
  if (useMockApi()) return;
  const res = await fetch(`${API_BASE}/api/cards/${cardId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(`Failed to delete card: ${res.statusText}`);
}

export async function createColumn(
  boardId: string,
  input: CreateColumnInput
): Promise<Column> {
  if (useMockApi()) {
    return {
      id: `col-${Date.now()}`,
      title: input.title,
      position: 0,
      boardId,
      cards: [],
    };
  }
  const res = await fetch(`${API_BASE}/api/boards/${boardId}/columns`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`Failed to create column: ${res.statusText}`);
  return res.json();
}

export async function deleteColumn(columnId: string): Promise<void> {
  if (useMockApi()) return;
  const res = await fetch(`${API_BASE}/api/columns/${columnId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(`Failed to delete column: ${res.statusText}`);
}

