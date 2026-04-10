"use client";

import { useCallback, useState } from "react";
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
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { KanbanColumn } from "./kanban-column";
import { KanbanCardItem } from "./kanban-card";
import { CardDialog } from "./card-dialog";
import * as api from "@/lib/kanban-api";
import type { Board, Card, Column, CreateCardInput } from "@/types/kanban";

interface KanbanBoardProps {
  initialBoard: Board;
}

export function KanbanBoard({ initialBoard }: KanbanBoardProps) {
  const [board, setBoard] = useState<Board>(initialBoard);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | undefined>();
  const [targetColumnId, setTargetColumnId] = useState<string>("");
  const [newColumnTitle, setNewColumnTitle] = useState("");
  const [addingColumn, setAddingColumn] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // ─── Helpers ──────────────────────────────────────────────────────

  const findColumnByCardId = useCallback(
    (cardId: string): Column | undefined =>
      board.columns.find((col) => col.cards.some((c) => c.id === cardId)),
    [board.columns]
  );

  // ─── Drag & Drop ─────────────────────────────────────────────────

  function handleDragStart(event: DragStartEvent) {
    const { active } = event;
    if (active.data.current?.type === "card") {
      setActiveCard(active.data.current.card);
    }
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeCol = findColumnByCardId(activeId);
    const overCol =
      board.columns.find((c) => c.id === overId) ??
      findColumnByCardId(overId);

    if (!activeCol || !overCol || activeCol.id === overCol.id) return;

    // Move card to another column optimistically
    setBoard((prev) => {
      const newColumns = prev.columns.map((col) => {
        if (col.id === activeCol.id) {
          return {
            ...col,
            cards: col.cards.filter((c) => c.id !== activeId),
          };
        }
        if (col.id === overCol.id) {
          const movedCard = activeCol.cards.find((c) => c.id === activeId);
          if (!movedCard) return col;
          const overCardIndex = col.cards.findIndex((c) => c.id === overId);
          const insertIndex = overCardIndex >= 0 ? overCardIndex : col.cards.length;
          const newCards = [...col.cards];
          newCards.splice(insertIndex, 0, {
            ...movedCard,
            columnId: overCol.id,
          });
          return { ...col, cards: newCards };
        }
        return col;
      });
      return { ...prev, columns: newColumns };
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveCard(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    const col = findColumnByCardId(activeId);
    if (!col) return;

    // Reorder within the same column
    const oldIndex = col.cards.findIndex((c) => c.id === activeId);
    const newIndex = col.cards.findIndex((c) => c.id === overId);

    if (oldIndex !== -1 && newIndex !== -1) {
      setBoard((prev) => {
        const newColumns = prev.columns.map((c) => {
          if (c.id !== col.id) return c;
          const newCards = [...c.cards];
          const [moved] = newCards.splice(oldIndex, 1);
          newCards.splice(newIndex, 0, moved);
          return {
            ...c,
            cards: newCards.map((card, i) => ({ ...card, position: i })),
          };
        });
        return { ...prev, columns: newColumns };
      });
    }

    // Fire-and-forget API call
    const targetCol = findColumnByCardId(activeId);
    if (targetCol) {
      const cardIndex = targetCol.cards.findIndex((c) => c.id === activeId);
      api.moveCard(activeId, {
        columnId: targetCol.id,
        position: cardIndex >= 0 ? cardIndex : 0,
      }).catch(console.error);
    }
  }

  // ─── Card CRUD ────────────────────────────────────────────────────

  function handleAddCard(columnId: string) {
    setEditingCard(undefined);
    setTargetColumnId(columnId);
    setDialogOpen(true);
  }

  function handleEditCard(card: Card) {
    setEditingCard(card);
    setTargetColumnId(card.columnId);
    setDialogOpen(true);
  }

  async function handleSaveCard(data: CreateCardInput) {
    if (editingCard) {
      // Update existing card optimistically
      setBoard((prev) => ({
        ...prev,
        columns: prev.columns.map((col) => ({
          ...col,
          cards: col.cards.map((c) =>
            c.id === editingCard.id
              ? { ...c, ...data, updatedAt: new Date().toISOString() }
              : c
          ),
        })),
      }));
      api.updateCard(editingCard.id, data).catch(console.error);
    } else {
      // Create new card optimistically
      const tempCard: Card = {
        id: `temp-${Date.now()}`,
        ...data,
        columnId: targetColumnId,
        position: board.columns.find((c) => c.id === targetColumnId)?.cards.length ?? 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setBoard((prev) => ({
        ...prev,
        columns: prev.columns.map((col) =>
          col.id === targetColumnId
            ? { ...col, cards: [...col.cards, tempCard] }
            : col
        ),
      }));
      try {
        const created = await api.createCard(targetColumnId, data);
        // Replace temp card with real one
        setBoard((prev) => ({
          ...prev,
          columns: prev.columns.map((col) => ({
            ...col,
            cards: col.cards.map((c) => (c.id === tempCard.id ? created : c)),
          })),
        }));
      } catch (err) {
        console.error(err);
        // Revert on failure
        setBoard((prev) => ({
          ...prev,
          columns: prev.columns.map((col) => ({
            ...col,
            cards: col.cards.filter((c) => c.id !== tempCard.id),
          })),
        }));
      }
    }
  }

  function handleDeleteCard(cardId: string) {
    // Optimistic delete
    setBoard((prev) => ({
      ...prev,
      columns: prev.columns.map((col) => ({
        ...col,
        cards: col.cards.filter((c) => c.id !== cardId),
      })),
    }));
    api.deleteCard(cardId).catch(console.error);
  }

  // ─── Column CRUD ──────────────────────────────────────────────────

  async function handleAddColumn() {
    if (!newColumnTitle.trim()) return;
    const title = newColumnTitle.trim();
    setNewColumnTitle("");
    setAddingColumn(false);

    const tempCol: Column = {
      id: `temp-col-${Date.now()}`,
      title,
      position: board.columns.length,
      boardId: board.id,
      cards: [],
    };

    setBoard((prev) => ({
      ...prev,
      columns: [...prev.columns, tempCol],
    }));

    try {
      const created = await api.createColumn(board.id, { title });
      setBoard((prev) => ({
        ...prev,
        columns: prev.columns.map((c) => (c.id === tempCol.id ? created : c)),
      }));
    } catch (err) {
      console.error(err);
      setBoard((prev) => ({
        ...prev,
        columns: prev.columns.filter((c) => c.id !== tempCol.id),
      }));
    }
  }

  function handleDeleteColumn(columnId: string) {
    setBoard((prev) => ({
      ...prev,
      columns: prev.columns.filter((c) => c.id !== columnId),
    }));
    api.deleteColumn(columnId).catch(console.error);
  }

  // ─── Render ───────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-full">
      {/* Board Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <div>
          <h1 className="text-xl font-bold">{board.title}</h1>
          {board.description && (
            <p className="text-sm text-muted-foreground">{board.description}</p>
          )}
        </div>
      </div>

      {/* Board Content */}
      <div className="flex-1 overflow-x-auto p-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 h-full items-start">
            {board.columns
              .sort((a, b) => a.position - b.position)
              .map((column) => (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  onAddCard={handleAddCard}
                  onEditCard={handleEditCard}
                  onDeleteCard={handleDeleteCard}
                  onDeleteColumn={handleDeleteColumn}
                />
              ))}

            {/* Add Column */}
            {addingColumn ? (
              <div className="w-72 shrink-0 p-3 rounded-xl border bg-muted/40 space-y-2">
                <Input
                  value={newColumnTitle}
                  onChange={(e) => setNewColumnTitle(e.target.value)}
                  placeholder="Column title"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddColumn();
                    if (e.key === "Escape") {
                      setAddingColumn(false);
                      setNewColumnTitle("");
                    }
                  }}
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleAddColumn}>
                    Add
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setAddingColumn(false);
                      setNewColumnTitle("");
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="outline"
                className="w-72 shrink-0 h-10 border-dashed"
                onClick={() => setAddingColumn(true)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Column
              </Button>
            )}
          </div>

          {/* Drag Overlay */}
          <DragOverlay>
            {activeCard ? (
              <div className="opacity-90 rotate-3">
                <KanbanCardItem
                  card={activeCard}
                  onEdit={() => {}}
                  onDelete={() => {}}
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Card Dialog */}
      <CardDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        card={editingCard}
        onSave={handleSaveCard}
      />
    </div>
  );
}
