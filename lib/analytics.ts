import { formatCurrency } from "@/lib/format";
import type {
  BillItem,
  NotificationItem,
  TaskItem,
  WeeklySpendPoint,
} from "@/types/homesync";

interface RawExpenseForAnalytics {
  amount_cents: number;
  paid_by: string;
  expense_date: string;
  expense_splits?: Array<{
    user_id: string;
    amount_cents: number;
    is_settled: boolean;
  }> | null;
}

/**
 * Aggregates expenses over the last 7 days into Recharts-ready daily points.
 */
export function buildWeeklySpending(
  expenses: RawExpenseForAnalytics[],
  locale: string
): WeeklySpendPoint[] {
  const today = new Date();
  const buckets: Array<{ dateKey: string; day: string; cents: number }> = [];

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const dateKey = d.toISOString().slice(0, 10);
    const day = d.toLocaleDateString(locale, { weekday: "short" });
    buckets.push({ dateKey, day, cents: 0 });
  }

  const bucketMap = new Map(buckets.map((b) => [b.dateKey, b]));

  for (const exp of expenses) {
    const key = exp.expense_date.slice(0, 10);
    const bucket = bucketMap.get(key);
    if (bucket) {
      bucket.cents += exp.amount_cents;
    }
  }

  return buckets.map((b) => ({
    day: b.day,
    amount: Math.round(b.cents) / 100,
  }));
}

/**
 * Computes net balance in cents per member:
 * Positive = others owe this member; Negative = this member owes others.
 */
export function computeMemberBalances(
  expenses: RawExpenseForAnalytics[],
  memberIds: string[]
): Map<string, number> {
  const balances = new Map<string, number>();
  for (const id of memberIds) {
    balances.set(id, 0);
  }

  for (const exp of expenses) {
    const splits = exp.expense_splits ?? [];
    for (const split of splits) {
      if (split.is_settled || split.user_id === exp.paid_by) continue;
      balances.set(
        exp.paid_by,
        (balances.get(exp.paid_by) ?? 0) + split.amount_cents
      );
      balances.set(
        split.user_id,
        (balances.get(split.user_id) ?? 0) - split.amount_cents
      );
    }
  }

  return balances;
}

/**
 * Builds live household notifications from real overdue tasks, bills, and pending invites.
 */
export function buildLiveNotifications(
  tasks: TaskItem[],
  bills: BillItem[],
  pendingInvitesCount: number,
  currency: string,
  locale: string
): NotificationItem[] {
  const items: NotificationItem[] = [];

  const overdueBills = bills.filter((b) => b.status === "overdue");
  for (const bill of overdueBills.slice(0, 3)) {
    items.push({
      id: `bill-overdue-${bill.id}`,
      type: "bill",
      title: `Overdue bill: ${bill.title}`,
      description: `${formatCurrency(bill.amountCents, currency, locale)} (${bill.dueDateLabel})`,
      timeAgo: "Overdue",
      unread: true,
    });
  }

  const overdueTasks = tasks.filter((t) => t.isOverdue && t.status !== "completed");
  for (const task of overdueTasks.slice(0, 3)) {
    items.push({
      id: `task-overdue-${task.id}`,
      type: "task",
      title: `Overdue task: ${task.title}`,
      description: `Assigned to ${task.assignedToName} (${task.dueDateLabel})`,
      timeAgo: "Overdue",
      unread: true,
    });
  }

  const upcomingBills = bills.filter((b) => b.status === "unpaid");
  for (const bill of upcomingBills.slice(0, 2)) {
    items.push({
      id: `bill-upcoming-${bill.id}`,
      type: "bill",
      title: `Upcoming bill: ${bill.title}`,
      description: `${formatCurrency(bill.amountCents, currency, locale)} • ${bill.dueDateLabel}`,
      timeAgo: "Upcoming",
      unread: false,
    });
  }

  if (pendingInvitesCount > 0) {
    items.push({
      id: "invites-pending",
      type: "household",
      title: "Pending household invitations",
      description: `${pendingInvitesCount} invite${pendingInvitesCount > 1 ? "s" : ""} waiting to be accepted.`,
      timeAgo: "Active",
      unread: false,
    });
  }

  if (items.length === 0) {
    items.push({
      id: "all-caught-up",
      type: "household",
      title: "All caught up!",
      description: "No overdue tasks or bills in your household right now.",
      timeAgo: "Now",
      unread: false,
    });
  }

  return items;
}
