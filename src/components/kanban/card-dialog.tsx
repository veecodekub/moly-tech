"use client"

import { useEffect, useState } from "react"
import { TrashIcon } from "lucide-react"

import type { KanbanCard, Priority } from "@/lib/kanban-types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const priorities: { value: Priority; label: string }[] = [
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
  { value: "none", label: "None" },
]

interface CardDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  card?: KanbanCard
  columnId?: string
  onSave: (card: KanbanCard, columnId: string) => void
  onDelete?: (cardId: string) => void
}

export function CardDialog({
  open,
  onOpenChange,
  card,
  columnId,
  onSave,
  onDelete,
}: CardDialogProps) {
  const isEditing = !!card

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState<Priority>("none")
  const [assignee, setAssignee] = useState("")
  const [dueDate, setDueDate] = useState("")

  useEffect(() => {
    if (open) {
      setTitle(card?.title ?? "")
      setDescription(card?.description ?? "")
      setPriority(card?.priority ?? "none")
      setAssignee(card?.assignee?.name ?? "")
      setDueDate(card?.dueDate ?? "")
    }
  }, [open, card])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !columnId) return

    const savedCard: KanbanCard = {
      id: card?.id ?? `card-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      assignee: assignee.trim() ? { name: assignee.trim() } : undefined,
      dueDate: dueDate || undefined,
      labels: card?.labels,
    }

    onSave(savedCard, columnId)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Card" : "New Card"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="card-title">Title</Label>
            <Input
              id="card-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Card title"
              required
              autoFocus
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="card-description">Description</Label>
            <Input
              id="card-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(val) => setPriority(val as Priority)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {priorities.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="card-due-date">Due Date</Label>
              <Input
                id="card-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="card-assignee">Assignee</Label>
            <Input
              id="card-assignee"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              placeholder="Assignee name"
            />
          </div>

          <DialogFooter>
            {isEditing && onDelete && (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => onDelete(card.id)}
                className="mr-auto"
              >
                <TrashIcon className="mr-1 size-4" />
                Delete
              </Button>
            )}
            <Button type="submit" size="sm">
              {isEditing ? "Save Changes" : "Add Card"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
