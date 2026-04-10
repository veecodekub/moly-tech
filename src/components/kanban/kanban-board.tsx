"use client"

import * as React from "react"
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core"
import { sortableKeyboardCoordinates, arrayMove } from "@dnd-kit/sortable"
import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { KanbanColumn } from "./kanban-column"
import { KanbanCard } from "./kanban-card"
import { CardDialog } from "./card-dialog"
import type { KanbanCardData, KanbanColumnData } from "./types"

interface KanbanBoardProps {
  initialColumns: KanbanColumnData[]
}

export function KanbanBoard({ initialColumns }: KanbanBoardProps) {
  const [columns, setColumns] = React.useState<KanbanColumnData[]>(initialColumns)
  const [activeCard, setActiveCard] = React.useState<KanbanCardData | null>(null)
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [editingCard, setEditingCard] = React.useState<KanbanCardData | null>(null)
  const [targetColumnId, setTargetColumnId] = React.useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  function findColumnByCardId(cardId: string) {
    return columns.find((col) => col.cards.some((c) => c.id === cardId))
  }

  function handleDragStart(event: DragStartEvent) {
    const card = columns
      .flatMap((col) => col.cards)
      .find((c) => c.id === event.active.id)
    setActiveCard(card ?? null)
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    const sourceCol = findColumnByCardId(activeId)
    const overCol = findColumnByCardId(overId) ?? columns.find((c) => c.id === overId)

    if (!sourceCol || !overCol || sourceCol.id === overCol.id) return

    setColumns((prev) => {
      const sourceCards = sourceCol.cards.filter((c) => c.id !== activeId)
      const movedCard = sourceCol.cards.find((c) => c.id === activeId)!
      const overCardIndex = overCol.cards.findIndex((c) => c.id === overId)
      const insertIndex = overCardIndex >= 0 ? overCardIndex : overCol.cards.length

      const targetCards = [...overCol.cards]
      targetCards.splice(insertIndex, 0, movedCard)

      return prev.map((col) => {
        if (col.id === sourceCol.id) return { ...col, cards: sourceCards }
        if (col.id === overCol.id) return { ...col, cards: targetCards }
        return col
      })
    })
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveCard(null)
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    if (activeId === overId) return

    const col = findColumnByCardId(activeId)
    if (!col) return

    const oldIndex = col.cards.findIndex((c) => c.id === activeId)
    const newIndex = col.cards.findIndex((c) => c.id === overId)

    if (oldIndex !== -1 && newIndex !== -1) {
      setColumns((prev) =>
        prev.map((c) =>
          c.id === col.id
            ? { ...c, cards: arrayMove(c.cards, oldIndex, newIndex) }
            : c
        )
      )
    }
  }

  function handleAddCard(columnId: string) {
    setEditingCard(null)
    setTargetColumnId(columnId)
    setDialogOpen(true)
  }

  function handleEditCard(card: KanbanCardData) {
    setEditingCard(card)
    setTargetColumnId(null)
    setDialogOpen(true)
  }

  function handleSaveCard(data: Omit<KanbanCardData, "id"> & { id?: string }) {
    if (data.id) {
      setColumns((prev) =>
        prev.map((col) => ({
          ...col,
          cards: col.cards.map((c) =>
            c.id === data.id ? { ...c, ...data, id: c.id } : c
          ),
        }))
      )
    } else {
      const newCard: KanbanCardData = {
        ...data,
        id: `card-${Date.now()}`,
      }
      setColumns((prev) =>
        prev.map((col) =>
          col.id === targetColumnId
            ? { ...col, cards: [...col.cards, newCard] }
            : col
        )
      )
    }
  }

  function handleAddColumn() {
    const newCol: KanbanColumnData = {
      id: `col-${Date.now()}`,
      title: `New Column`,
      cards: [],
    }
    setColumns((prev) => [...prev, newCol])
  }

  return (
    <div className="flex h-full flex-col">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <ScrollArea className="flex-1">
          <div className="flex gap-4 p-4">
            {columns.map((column) => (
              <div key={column.id} className="flex flex-col gap-2">
                <KanbanColumn column={column} onEditCard={handleEditCard} />
                <Button
                  variant="ghost"
                  size="sm"
                  className="mx-2 justify-start text-muted-foreground"
                  onClick={() => handleAddCard(column.id)}
                >
                  <PlusIcon className="mr-1 size-4" />
                  Add card
                </Button>
              </div>
            ))}

            <button
              onClick={handleAddColumn}
              className="flex h-10 w-72 shrink-0 items-center justify-center gap-2 rounded-xl border border-dashed border-muted-foreground/30 text-sm text-muted-foreground transition-colors hover:border-muted-foreground/50 hover:text-foreground"
            >
              <PlusIcon className="size-4" />
              Add Column
            </button>
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        <DragOverlay>
          {activeCard ? (
            <div className="w-72 rotate-3">
              <KanbanCard card={activeCard} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <CardDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        card={editingCard}
        onSave={handleSaveCard}
      />
    </div>
  )
}
