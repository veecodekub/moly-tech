import { KanbanBoard } from "@/components/kanban"
import { mockBoard } from "@/lib/mock-data"

export default function BoardPage() {
  return (
    <main className="flex h-dvh flex-col bg-background">
      <KanbanBoard
        initialColumns={mockBoard.columns}
        title={mockBoard.title}
      />
    </main>
  )
}
