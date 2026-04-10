"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { CalendarIcon, GripVerticalIcon } from "lucide-react"

import type { KanbanCard as KanbanCardType, Priority } from "@/lib/kanban-types"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

const priorityConfig: Record<Priority, { label: string; className: string }> = {
  urgent: { label: "Urgent", className: "bg-red-500/15 text-red-700 dark:text-red-400" },
  high: { label: "High", className: "bg-orange-500/15 text-orange-700 dark:text-orange-400" },
  medium: { label: "Medium", className: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400" },
  low: { label: "Low", className: "bg-green-500/15 text-green-700 dark:text-green-400" },
  none: { label: "", className: "" },
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr)
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

interface KanbanCardProps {
  card: KanbanCardType
  onEdit?: (card: KanbanCardType) => void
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
        "group cursor-grab rounded-lg border bg-card p-3 text-card-foreground shadow-xs transition-shadow hover:shadow-md active:cursor-grabbing",
        isDragging && "opacity-50 shadow-lg"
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
        <p className="text-sm font-medium leading-snug">{card.title}</p>
        <button
          className="shrink-0 cursor-grab opacity-0 transition-opacity group-hover:opacity-100 active:cursor-grabbing"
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

      <div className="flex flex-wrap items-center gap-1.5">
        {card.priority !== "none" && (
          <Badge
            variant="outline"
            className={cn("border-0 text-[10px] font-semibold", priority.className)}
          >
            {priority.label}
          </Badge>
        )}

        {card.labels?.map((label) => (
          <Badge key={label} variant="secondary" className="text-[10px]">
            {label}
          </Badge>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {card.dueDate && (
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <CalendarIcon className="size-3" />
              {formatDate(card.dueDate)}
            </span>
          )}
        </div>

        {card.assignee && (
          <Avatar className="size-6">
            <AvatarFallback className="text-[10px]">
              {getInitials(card.assignee.name)}
            </AvatarFallback>
          </Avatar>
        )}
      </div>
    </div>
  )
}
