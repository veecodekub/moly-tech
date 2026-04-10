import { Suspense } from "react";
import { fetchBoard } from "@/lib/kanban-api";
import { KanbanBoard } from "@/components/kanban/kanban-board";
import { BoardSkeleton } from "./loading";

export const metadata = {
  title: "Board - Moly Tech",
  description: "Kanban board for project management",
};

async function BoardContent() {
  const board = await fetchBoard("board-1");
  return <KanbanBoard initialBoard={board} />;
}

export default function BoardPage() {
  return (
    <Suspense fallback={<BoardSkeleton />}>
      <BoardContent />
    </Suspense>
  );
}
