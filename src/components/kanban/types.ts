export type Priority = "urgent" | "high" | "medium" | "low"

export interface KanbanCardData {
  id: string
  title: string
  description?: string
  priority: Priority
  assignee?: {
    name: string
    avatar?: string
  }
  dueDate?: string
}

export interface KanbanColumnData {
  id: string
  title: string
  cards: KanbanCardData[]
}
