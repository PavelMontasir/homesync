import {
  LayoutDashboard,
  CheckSquare,
  Receipt,
  CreditCard,
  Users,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavSectionId =
  | "overview"
  | "tasks"
  | "expenses"
  | "bills"
  | "family"
  | "settings";

export interface NavItem {
  id: NavSectionId;
  label: string;
  icon: LucideIcon;
  badge?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "tasks", label: "Tasks", icon: CheckSquare },
  { id: "expenses", label: "Expenses", icon: Receipt },
  { id: "bills", label: "Bills", icon: CreditCard },
  { id: "family", label: "Family", icon: Users },
  { id: "settings", label: "Settings", icon: Settings },
];
