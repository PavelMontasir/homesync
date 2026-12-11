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
        "flex h-full flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground backdrop-blur-2xl",
        className
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm ring-1 ring-primary/20 transition-transform duration-200 hover:scale-105">
          <Home className="h-4 w-4" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold tracking-tight">HomeSync</span>
          <span className="max-w-[150px] truncate text-[11px] text-muted-foreground">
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
                "group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0 transition-transform duration-200",
                    !isActive && "group-hover:scale-110"
                  )}
                />
                {item.label}
              </span>
              {countBadge !== null && (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors",
                    isActive
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-foreground/8 text-foreground"
                  )}
                >
                  {countBadge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Live Status Footer */}
      <div className="border-t border-sidebar-border p-4">
        <div className="glass-surface rounded-xl p-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <p className="text-xs font-medium text-foreground">Live Workspace</p>
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Synced with Supabase
          </p>
        </div>
      </div>
    </aside>
  );
}
