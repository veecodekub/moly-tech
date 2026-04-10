"use client"

import * as React from "react"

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
import { Textarea } from "@/components/ui/textarea"
import type { KanbanCardData, Priority } from "./types"

interface CardDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  card?: KanbanCardData | null
  onSave: (card: Omit<KanbanCardData, "id"> & { id?: string }) => void
}

export function CardDialog({ open, onOpenChange, card, onSave }: CardDialogProps) {
  const [title, setTitle] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [priority, setPriority] = React.useState<Priority>("medium")
  const [assigneeName, setAssigneeName] = React.useState("")
  const [dueDate, setDueDate] = React.useState("")

  React.useEffect(() => {
    if (card) {
      setTitle(card.title)
      setDescription(card.description ?? "")
      setPriority(card.priority)
      setAssigneeName(card.assignee?.name ?? "")
      setDueDate(card.dueDate ?? "")
    } else {
      setTitle("")
      setDescription("")
      setPriority("medium")
      setAssigneeName("")
      setDueDate("")
    }
  }, [card, open])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return

    onSave({
      ...(card ? { id: card.id } : {}),
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      assignee: assigneeName.trim() ? { name: assigneeName.trim() } : undefined,
      dueDate: dueDate || undefined,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{card ? "Edit Card" : "Add Card"}</DialogTitle>
          </DialogHeader>

          <div className="mt-4 grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="card-title">Title</Label>
              <Input
                id="card-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Card title"
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="card-description">Description</Label>
              <Textarea
                id="card-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description"
                rows={3}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="card-priority">Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
                <SelectTrigger id="card-priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="card-assignee">Assignee</Label>
              <Input
                id="card-assignee"
                value={assigneeName}
                onChange={(e) => setAssigneeName(e.target.value)}
                placeholder="Assignee name"
              />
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

          <DialogFooter className="mt-4">
            <Button type="submit">{card ? "Save Changes" : "Add Card"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
