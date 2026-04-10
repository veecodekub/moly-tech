import type { ReactNode } from "react";
import Link from "next/link";
import { LayoutDashboard, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BoardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col h-screen">
      {/* Top Nav */}
      <header className="flex items-center gap-4 px-6 py-3 border-b bg-background">
        <Link href="/" className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors">
          <Home className="h-4 w-4" />
          Home
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="flex items-center gap-2 text-sm font-medium text-primary">
          <LayoutDashboard className="h-4 w-4" />
          Board
        </span>
      </header>

      {/* Board Content */}
      <main className="flex-1 overflow-hidden">{children}</main>
    </div>
  );
}
