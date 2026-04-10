import { KanbanBoard } from "@/components/kanban"
import { mockColumns } from "@/components/kanban/mock-data"

export const metadata = {
  title: "Kanban Board",
  description: "Project management kanban board",
}

export default function KanbanPage() {
  return (
    <div className="flex h-screen flex-col bg-background">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-xl font-semibold">Kanban Board</h1>
          <p className="text-sm text-muted-foreground">
            Manage your project tasks
          </p>
        </div>
      </header>
      <main className="flex-1 overflow-hidden">
        <KanbanBoard initialColumns={mockColumns} />
      </main>
    </div>
  )
}
