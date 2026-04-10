export type Priority = "urgent" | "high" | "medium" | "low" | "none"

export interface KanbanCard {
  id: string
  title: string
  description?: string
  priority: Priority
  assignee?: {
    name: string
    avatar?: string
  }
  dueDate?: string
  labels?: string[]
}

export interface KanbanColumn {
  id: string
  title: string
  cards: KanbanCard[]
}

export interface KanbanBoard {
  id: string
  title: string
  columns: KanbanColumn[]
}
