"use client"

import { useDroppable } from "@dnd-kit/core"
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { MoreHorizontalIcon, PlusIcon } from "lucide-react"

import type { KanbanCard as KanbanCardType, KanbanColumn as KanbanColumnType } from "@/lib/kanban-types"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { KanbanCard } from "./kanban-card"

interface KanbanColumnProps {
  column: KanbanColumnType
  onAddCard?: (columnId: string) => void
  onEditCard?: (card: KanbanCardType) => void
}

export function KanbanColumn({ column, onAddCard, onEditCard }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id })

  return (
    <div
      className="flex w-72 shrink-0 flex-col rounded-xl bg-muted/50"
      role="region"
      aria-label={`${column.title} column`}
    >
      <div className="flex items-center justify-between px-3 pt-3 pb-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">{column.title}</h3>
          <span className="flex size-5 items-center justify-center rounded-full bg-muted text-[11px] font-medium text-muted-foreground">
            {column.cards.length}
          </span>
        </div>
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onAddCard?.(column.id)}
            aria-label={`Add card to ${column.title}`}
          >
            <PlusIcon className="size-4" />
          </Button>
          <Button variant="ghost" size="icon-xs" aria-label="Column options">
            <MoreHorizontalIcon className="size-4" />
          </Button>
        </div>
      </div>

      <SortableContext
        items={column.cards.map((c) => c.id)}
        strategy={verticalListSortingStrategy}
      >
        <div
          ref={setNodeRef}
          className={cn(
            "flex min-h-[60px] flex-1 flex-col gap-2 px-2 pb-2 transition-colors",
            isOver && "rounded-lg bg-primary/5"
          )}
        >
          {column.cards.map((card) => (
            <KanbanCard key={card.id} card={card} onEdit={onEditCard} />
          ))}
        </div>
      </SortableContext>

      <div className="px-2 pb-2">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-muted-foreground"
          onClick={() => onAddCard?.(column.id)}
        >
          <PlusIcon className="mr-1 size-4" />
          Add card
        </Button>
      </div>
    </div>
  )
}
