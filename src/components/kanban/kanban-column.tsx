"use client";

import { useMemo } from "react";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { KanbanCardItem } from "./kanban-card";
import type { Card, Column } from "@/types/kanban";

interface KanbanColumnProps {
  column: Column;
  onAddCard: (columnId: string) => void;
  onEditCard: (card: Card) => void;
  onDeleteCard: (cardId: string) => void;
  onDeleteColumn: (columnId: string) => void;
}

export function KanbanColumn({
  column,
  onAddCard,
  onEditCard,
  onDeleteCard,
  onDeleteColumn,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: "column", column },
  });

  const cardIds = useMemo(
    () => column.cards.map((c) => c.id),
    [column.cards]
  );

  return (
    <div
      className={`flex flex-col w-72 shrink-0 rounded-xl border bg-muted/40 transition-colors ${
        isOver ? "border-primary/50 bg-primary/5" : ""
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between p-3 pb-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">{column.title}</h3>
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
            {column.cards.length}
          </Badge>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onAddCard(column.id)}
            aria-label={`Add card to ${column.title}`}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => onDeleteColumn(column.id)}
            aria-label={`Delete column ${column.title}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Cards */}
      <ScrollArea className="flex-1 px-3 pb-3">
        <div ref={setNodeRef} className="flex flex-col gap-2 min-h-[40px]">
          <SortableContext
            items={cardIds}
            strategy={verticalListSortingStrategy}
          >
            {column.cards
              .sort((a, b) => a.position - b.position)
              .map((card) => (
                <KanbanCardItem
                  key={card.id}
                  card={card}
                  onEdit={onEditCard}
                  onDelete={onDeleteCard}
                />
              ))}
          </SortableContext>
        </div>
      </ScrollArea>
    </div>
  );
}
