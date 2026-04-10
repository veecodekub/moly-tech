"use client"

import { useDroppable } from "@dnd-kit/core"
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"

import { cn } from "@/lib/utils"
import { KanbanCard } from "./kanban-card"
import type { KanbanCardData, KanbanColumnData } from "./types"

interface KanbanColumnProps {
  column: KanbanColumnData
  onEditCard?: (card: KanbanCardData) => void
}

export function KanbanColumn({ column, onEditCard }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id })

  return (
    <div
      className={cn(
        "flex h-full w-72 shrink-0 flex-col rounded-xl bg-muted/50",
        isOver && "ring-2 ring-primary/30"
      )}
    >
      <div className="flex items-center justify-between px-3 py-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">{column.title}</h3>
          <span className="flex size-5 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
            {column.cards.length}
          </span>
        </div>
      </div>

      <SortableContext
        id={column.id}
        items={column.cards.map((c) => c.id)}
        strategy={verticalListSortingStrategy}
      >
        <div
          ref={setNodeRef}
          className="flex min-h-[120px] flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2"
          role="list"
          aria-label={`${column.title} column`}
        >
          {column.cards.map((card) => (
            <div key={card.id} role="listitem">
              <KanbanCard card={card} onEdit={onEditCard} />
            </div>
          ))}
        </div>
      </SortableContext>
    </div>
  )
}
