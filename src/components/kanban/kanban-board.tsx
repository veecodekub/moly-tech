"use client"

import { useCallback, useState } from "react"
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core"
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable"
import { PlusIcon } from "lucide-react"

import type {
  KanbanCard as KanbanCardType,
  KanbanColumn as KanbanColumnType,
} from "@/lib/kanban-types"
import { Button } from "@/components/ui/button"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { KanbanCard } from "./kanban-card"
import { KanbanColumn } from "./kanban-column"
import { CardDialog } from "./card-dialog"

interface KanbanBoardProps {
  initialColumns: KanbanColumnType[]
  title?: string
}

export function KanbanBoard({ initialColumns, title }: KanbanBoardProps) {
  const [columns, setColumns] = useState(initialColumns)
  const [activeCard, setActiveCard] = useState<KanbanCardType | null>(null)
  const [dialogState, setDialogState] = useState<{
    open: boolean
    card?: KanbanCardType
    columnId?: string
  }>({ open: false })

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const findColumn = useCallback(
    (cardId: string) => {
      return columns.find((col) => col.cards.some((c) => c.id === cardId))
    },
    [columns]
  )

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const { active } = event
      const col = findColumn(active.id as string)
      const card = col?.cards.find((c) => c.id === active.id)
      if (card) setActiveCard(card)
    },
    [findColumn]
  )

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event
      if (!over) return

      const activeId = active.id as string
      const overId = over.id as string

      const activeCol = findColumn(activeId)
      const overCol = findColumn(overId) || columns.find((c) => c.id === overId)

      if (!activeCol || !overCol || activeCol.id === overCol.id) return

      setColumns((prev) => {
        const activeCards = [...activeCol.cards]
        const overCards = [...overCol.cards]
        const activeIdx = activeCards.findIndex((c) => c.id === activeId)
        const [movedCard] = activeCards.splice(activeIdx, 1)

        const overIdx = overCards.findIndex((c) => c.id === overId)
        const insertIdx = overIdx >= 0 ? overIdx : overCards.length

        overCards.splice(insertIdx, 0, movedCard)

        return prev.map((col) => {
          if (col.id === activeCol.id) return { ...col, cards: activeCards }
          if (col.id === overCol.id) return { ...col, cards: overCards }
          return col
        })
      })
    },
    [columns, findColumn]
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      setActiveCard(null)

      if (!over) return

      const activeId = active.id as string
      const overId = over.id as string

      if (activeId === overId) return

      const col = findColumn(activeId)
      if (!col) return

      const overInSameCol = col.cards.some((c) => c.id === overId)
      if (!overInSameCol) return

      setColumns((prev) =>
        prev.map((c) => {
          if (c.id !== col.id) return c
          const oldIdx = c.cards.findIndex((card) => card.id === activeId)
          const newIdx = c.cards.findIndex((card) => card.id === overId)
          return { ...c, cards: arrayMove(c.cards, oldIdx, newIdx) }
        })
      )
    },
    [findColumn]
  )

  const handleAddCard = useCallback((columnId: string) => {
    setDialogState({ open: true, columnId })
  }, [])

  const handleEditCard = useCallback((card: KanbanCardType) => {
    const col = columns.find((c) => c.cards.some((cd) => cd.id === card.id))
    setDialogState({ open: true, card, columnId: col?.id })
  }, [columns])

  const handleSaveCard = useCallback(
    (card: KanbanCardType, columnId: string) => {
      setColumns((prev) => {
        const existingCol = prev.find((c) =>
          c.cards.some((cd) => cd.id === card.id)
        )

        if (existingCol) {
          return prev.map((col) => ({
            ...col,
            cards: col.cards.map((c) => (c.id === card.id ? card : c)),
          }))
        }

        return prev.map((col) =>
          col.id === columnId
            ? { ...col, cards: [...col.cards, card] }
            : col
        )
      })
      setDialogState({ open: false })
    },
    []
  )

  const handleDeleteCard = useCallback((cardId: string) => {
    setColumns((prev) =>
      prev.map((col) => ({
        ...col,
        cards: col.cards.filter((c) => c.id !== cardId),
      }))
    )
    setDialogState({ open: false })
  }, [])

  const handleAddColumn = useCallback(() => {
    const id = `col-${Date.now()}`
    setColumns((prev) => [
      ...prev,
      { id, title: `New Column`, cards: [] },
    ])
  }, [])

  return (
    <div className="flex h-full flex-col">
      {title && (
        <div className="flex items-center justify-between px-4 py-3 sm:px-6">
          <h1 className="text-xl font-bold">{title}</h1>
        </div>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <ScrollArea className="flex-1">
          <div className="flex gap-4 p-4 sm:px-6" role="list" aria-label="Kanban board columns">
            {columns.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                onAddCard={handleAddCard}
                onEditCard={handleEditCard}
              />
            ))}

            <Button
              variant="outline"
              className="h-auto w-72 shrink-0 flex-col gap-1 rounded-xl border-dashed py-8 text-muted-foreground"
              onClick={handleAddColumn}
            >
              <PlusIcon className="size-5" />
              Add Column
            </Button>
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
        open={dialogState.open}
        onOpenChange={(open) => setDialogState((s) => ({ ...s, open }))}
        card={dialogState.card}
        columnId={dialogState.columnId}
        onSave={handleSaveCard}
        onDelete={handleDeleteCard}
      />
    </div>
  )
}
