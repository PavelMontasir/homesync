"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, LogOut, Menu, Moon, Search, Sun } from "lucide-react";
import { signOut } from "@/app/auth/actions";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { AppSidebar } from "./app-sidebar";
import type { NavSectionId } from "./nav-items";
import type { NotificationItem } from "@/types/homesync";

export interface CurrentUserSummary {
  email: string;
  fullName: string;
}

interface AppTopbarProps {
  householdName: string;
  activeSection: NavSectionId;
  onSelectSection: (section: NavSectionId) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  notifications: NotificationItem[];
  pendingTasksCount: number;
  unpaidBillsCount: number;
  currentUser: CurrentUserSummary | null;
}

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.split("@")[0] || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AppTopbar({
  householdName,
  activeSection,
  onSelectSection,
  searchQuery,
  onSearchChange,
  notifications,
  pendingTasksCount,
  unpaidBillsCount,
  currentUser,
}: AppTopbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleMobileSelect = (section: NavSectionId) => {
    onSelectSection(section);
    setMobileMenuOpen(false);
  };

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("homesync-theme", isDark ? "dark" : "light");
    } catch {
      // Ignore storage errors in restricted contexts
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border/80 bg-background/65 px-4 backdrop-blur-2xl sm:px-6">
      {/* Left: Mobile Menu Trigger + Glass Search */}
      <div className="flex flex-1 items-center gap-3">
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card/70 text-foreground backdrop-blur-md transition-colors hover:bg-muted lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <AppSidebar
              householdName={householdName}
              activeSection={activeSection}
              onSelectSection={handleMobileSelect}
              pendingTasksCount={pendingTasksCount}
              unpaidBillsCount={unpaidBillsCount}
              className="border-r-0"
            />
          </SheetContent>
        </Sheet>

        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks, bills, or expenses..."
            className="h-9 rounded-xl border-border/80 bg-card/60 pl-9 backdrop-blur-md transition-all focus-visible:bg-card/90"
          />
        </div>
      </div>

      {/* Right: Theme Toggle + Notifications + Auth Controls */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card/70 text-foreground backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-muted"
        >
          <Sun className="hidden h-4 w-4 dark:block" />
          <Moon className="block h-4 w-4 dark:hidden" />
        </button>

        <Popover>
          <PopoverTrigger
            aria-label="View notifications"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card/70 text-foreground backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-muted"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive ring-2 ring-background" />
            )}
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="glass-surface w-80 rounded-2xl p-0"
          >
            <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
              <span className="text-sm font-semibold">Notifications</span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  {unreadCount} new
                </span>
              )}
            </div>
            <div className="divide-y divide-border/60">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-1 px-4 py-3 text-sm transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-foreground">
                      {item.title}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {item.timeAgo}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {currentUser ? (
          <div className="flex items-center gap-2.5 pl-1">
            <Avatar className="h-8 w-8 ring-1 ring-border">
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {getInitials(currentUser.fullName, currentUser.email)}
              </AvatarFallback>
            </Avatar>
            <div className="hidden text-left leading-tight md:block">
              <p className="text-xs font-medium text-foreground">
                {currentUser.fullName || currentUser.email}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {currentUser.email}
              </p>
            </div>
            <form action={signOut}>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card/70 px-3 text-xs font-medium text-foreground backdrop-blur-md transition-all duration-200 hover:bg-muted"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="inline-flex h-9 items-center justify-center rounded-xl border border-border bg-card/70 px-3.5 text-xs font-medium text-foreground backdrop-blur-md transition-all duration-200 hover:bg-muted"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-9 items-center justify-center rounded-xl bg-primary px-3.5 text-xs font-medium text-primary-foreground shadow-sm transition-all duration-200 hover:scale-[1.02] hover:bg-primary/90"
            >
              Sign up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
