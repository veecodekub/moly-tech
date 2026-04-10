export type Priority = "urgent" | "high" | "medium" | "low" | "none";

export interface Card {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  assignee?: string;
  dueDate?: string;
  columnId: string;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface Column {
  id: string;
  title: string;
  position: number;
  boardId: string;
  cards: Card[];
}

export interface Board {
  id: string;
  title: string;
  description?: string;
  columns: Column[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCardInput {
  title: string;
  description?: string;
  priority: Priority;
  assignee?: string;
  dueDate?: string;
}

export interface UpdateCardInput {
  title?: string;
  description?: string;
  priority?: Priority;
  assignee?: string;
  dueDate?: string;
}

export interface MoveCardInput {
  columnId: string;
  position: number;
}

export interface CreateColumnInput {
  title: string;
}
