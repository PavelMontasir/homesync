"use client";

import { Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, type NavSectionId } from "./nav-items";

interface AppSidebarProps {
  householdName: string;
  activeSection: NavSectionId;
  onSelectSection: (section: NavSectionId) => void;
  pendingTasksCount?: number;
  unpaidBillsCount?: number;
  className?: string;
}

export function AppSidebar({
  householdName,
  activeSection,
  onSelectSection,
  pendingTasksCount = 0,
  unpaidBillsCount = 0,
  className,
}: AppSidebarProps) {
  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-border bg-card text-card-foreground",
        className
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center gap-2.5 border-b border-border px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
          <Home className="h-4 w-4" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold tracking-tight">HomeSync</span>
          <span className="text-[11px] text-muted-foreground truncate max-w-[150px]">
            {householdName}
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 p-3" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;

          let countBadge: number | null = null;
          if (item.id === "tasks" && pendingTasksCount > 0) {
            countBadge = pendingTasksCount;
          } else if (item.id === "bills" && unpaidBillsCount > 0) {
            countBadge = unpaidBillsCount;
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={cn(
                "flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </span>
              {countBadge !== null && (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                    isActive
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-muted text-foreground"
                  )}
                >
                  {countBadge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Demo Environment Footer */}
      <div className="border-t border-border p-4">
        <div className="rounded-lg bg-muted/60 p-3">
          <p className="text-xs font-medium text-foreground">Demo Workspace</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Sample data active. Supabase connects in Phase 4.
          </p>
        </div>
      </div>
    </aside>
  );
}
