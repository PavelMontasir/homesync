export type MemberRole = "owner" | "admin" | "member";

export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "pending" | "completed";
export type RecurrenceFrequency = "none" | "daily" | "weekly" | "monthly";

export type ExpenseCategory =
  | "groceries"
  | "electricity"
  | "water"
  | "internet"
  | "rent"
  | "transportation"
  | "maintenance"
  | "entertainment"
  | "other";

export type BillStatus = "unpaid" | "paid" | "overdue";

export interface Household {
  id: string;
  name: string;
  currency: string;
  locale: string;
}

export interface HouseholdMember {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  initials: string;
  avatarColor: string;
  pendingTasksCount: number;
  balanceCents: number; // Positive = is owed money, Negative = owes money
}

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  assignedToId: string;
  assignedToName: string;
  assignedToInitials: string;
  dueDateLabel: string;
  priority: TaskPriority;
  status: TaskStatus;
  recurrence: RecurrenceFrequency;
  isOverdue?: boolean;
}

export interface ExpenseItem {
  id: string;
  title: string;
  category: ExpenseCategory;
  amountCents: number;
  paidByName: string;
  paidByInitials: string;
  dateLabel: string;
  splitSummary: string;
}

export interface BillItem {
  id: string;
  title: string;
  category: ExpenseCategory;
  amountCents: number;
  dueDateLabel: string;
  status: BillStatus;
  recurrence: RecurrenceFrequency;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timeAgo: string;
  unread: boolean;
  type: "task" | "bill" | "expense" | "household";
}

export interface WeeklySpendPoint {
  day: string;
  amount: number; // Major units for chart axis display
}
