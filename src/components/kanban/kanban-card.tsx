"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { CalendarIcon, GripVerticalIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import type { KanbanCardData, Priority } from "./types"

const priorityConfig: Record<Priority, { label: string; className: string }> = {
  urgent: { label: "Urgent", className: "bg-red-500/15 text-red-700 dark:text-red-400" },
  high: { label: "High", className: "bg-orange-500/15 text-orange-700 dark:text-orange-400" },
  medium: { label: "Medium", className: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400" },
  low: { label: "Low", className: "bg-green-500/15 text-green-700 dark:text-green-400" },
}

interface KanbanCardProps {
  card: KanbanCardData
  onEdit?: (card: KanbanCardData) => void
}

export function KanbanCard({ card, onEdit }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const priority = priorityConfig[card.priority]

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group cursor-grab rounded-lg border bg-card p-3 shadow-sm ring-1 ring-foreground/5 transition-shadow hover:shadow-md active:cursor-grabbing",
        isDragging && "z-50 opacity-50 shadow-lg"
      )}
      onClick={() => onEdit?.(card)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onEdit?.(card)
        }
      }}
      aria-label={`Card: ${card.title}`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h4 className="text-sm font-medium leading-snug">{card.title}</h4>
        <button
          className="shrink-0 cursor-grab opacity-0 transition-opacity group-hover:opacity-100"
          aria-label="Drag handle"
          {...attributes}
          {...listeners}
        >
          <GripVerticalIcon className="size-4 text-muted-foreground" />
        </button>
      </div>

      {card.description && (
        <p className="mb-2 line-clamp-2 text-xs text-muted-foreground">
          {card.description}
        </p>
      )}

      <div className="flex items-center justify-between gap-2">
        <Badge variant="outline" className={cn("text-[10px]", priority.className)}>
          {priority.label}
        </Badge>

        <div className="flex items-center gap-2">
          {card.dueDate && (
            <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <CalendarIcon className="size-3" />
              {new Date(card.dueDate).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>
          )}

          {card.assignee && (
            <Avatar className="size-5">
              <AvatarFallback className="text-[10px]">
                {card.assignee.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
          )}
        </div>
      </div>
    </div>
  )
}
