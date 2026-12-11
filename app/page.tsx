export const instant = false;

import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { InvitationItem } from "@/components/dashboard/family-panel";
import {
  buildLiveNotifications,
  buildWeeklySpending,
  computeMemberBalances,
} from "@/lib/analytics";
import { createClient } from "@/lib/supabase/server";
import {
  DEMO_BILLS,
  DEMO_EXPENSES,
  DEMO_HOUSEHOLD,
  DEMO_MEMBERS,
  DEMO_MONTHLY_TOTAL_CENTS,
  DEMO_NOTIFICATIONS,
  DEMO_TASKS,
  DEMO_WEEKLY_SPENDING,
} from "@/lib/mock-data/dashboard";
import type {
  BillItem,
  BillStatus,
  ExpenseCategory,
  ExpenseItem,
  Household,
  HouseholdMember,
  MemberRole,
  NotificationItem,
  RecurrenceFrequency,
  TaskItem,
  TaskPriority,
  TaskStatus,
  WeeklySpendPoint,
} from "@/types/homesync";

const AVATAR_COLORS = [
  "bg-indigo-100 text-indigo-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-sky-100 text-sky-700",
];

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let activeHousehold: Household = DEMO_HOUSEHOLD;
  let members: HouseholdMember[] = DEMO_MEMBERS;
  let invitations: InvitationItem[] = [];
  let tasks: TaskItem[] = DEMO_TASKS;
  let expenses: ExpenseItem[] = DEMO_EXPENSES;
  let bills: BillItem[] = DEMO_BILLS;
  let weeklySpending: WeeklySpendPoint[] = DEMO_WEEKLY_SPENDING;
  let notifications: NotificationItem[] = DEMO_NOTIFICATIONS;
  let monthlyTotalCents = DEMO_MONTHLY_TOTAL_CENTS;
  let currentUserRole: MemberRole | null = null;

  const currentUser = user
    ? {
        email: user.email ?? "",
        fullName:
          (typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : "") ||
          user.email?.split("@")[0] ||
          "Member",
      }
    : null;

  if (user) {
    const { data: membership } = await supabase
      .from("household_members")
      .select("household_id, role, households(id, name, currency, locale)")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();

    if (!membership || !membership.households) {
      redirect("/onboarding");
    }

    const householdRecord = Array.isArray(membership.households)
      ? membership.households[0]
      : membership.households;

    if (!householdRecord) {
      redirect("/onboarding");
    }

    currentUserRole = membership.role as MemberRole;
    activeHousehold = {
      id: householdRecord.id,
      name: householdRecord.name,
      currency: householdRecord.currency,
      locale: householdRecord.locale,
    };

    const [membersRes, invitesRes, tasksRes, expensesRes, billsRes] =
      await Promise.all([
        supabase
          .from("household_members")
          .select("user_id, role, profiles(id, full_name, email)")
          .eq("household_id", activeHousehold.id),
        supabase
          .from("household_invitations")
          .select("id, email, role, token, created_at")
          .eq("household_id", activeHousehold.id)
          .eq("status", "pending")
          .order("created_at", { ascending: false }),
        supabase
          .from("tasks")
          .select(
            "id, title, description, assigned_to, due_date, priority, status, recurrence"
          )
          .eq("household_id", activeHousehold.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("expenses")
          .select(
            "id, title, category, amount_cents, paid_by, expense_date, split_type, expense_splits(user_id, amount_cents, is_settled)"
          )
          .eq("household_id", activeHousehold.id)
          .order("expense_date", { ascending: false }),
        supabase
          .from("bills")
          .select(
            "id, title, category, amount_cents, due_date, status, recurrence"
          )
          .eq("household_id", activeHousehold.id)
          .order("due_date", { ascending: true }),
      ]);

    const nameMap = new Map<string, string>();
    const dbMembers = membersRes.data ?? [];
    const dbExpenses = expensesRes.data ?? [];
    const memberBalances = computeMemberBalances(
      dbExpenses,
      dbMembers.map((m) => m.user_id)
    );

    members = dbMembers.map((m, idx) => {
      const profile = Array.isArray(m.profiles) ? m.profiles[0] : m.profiles;
      const fullName =
        profile?.full_name || profile?.email?.split("@")[0] || "Member";
      const email = profile?.email || "";
      nameMap.set(m.user_id, fullName);

      const initials = fullName
        .split(/\s+/)
        .map((p: string) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

      return {
        id: m.user_id,
        name: fullName,
        email,
        role: m.role as MemberRole,
        initials: initials || "M",
        avatarColor: AVATAR_COLORS[idx % AVATAR_COLORS.length],
        pendingTasksCount: (tasksRes.data ?? []).filter(
          (t) => t.assigned_to === m.user_id && t.status === "pending"
        ).length,
        balanceCents: memberBalances.get(m.user_id) ?? 0,
      };
    });

    invitations = (invitesRes.data ?? []).map((inv) => ({
      id: inv.id,
      email: inv.email,
      role: inv.role as "admin" | "member",
      token: inv.token,
      createdAtLabel: new Date(inv.created_at).toLocaleDateString(
        activeHousehold.locale,
        { month: "short", day: "numeric" }
      ),
    }));

    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);

    tasks = (tasksRes.data ?? []).map((row) => {
      const dueDate = row.due_date ? new Date(row.due_date) : null;
      const isOverdue = Boolean(
        dueDate && dueDate < now && row.status !== "completed"
      );
      const assigneeName =
        (row.assigned_to ? nameMap.get(row.assigned_to) : null) ??
        currentUser?.fullName ??
        "Member";

      return {
        id: row.id,
        title: row.title,
        description: row.description ?? undefined,
        assignedToId: row.assigned_to ?? user.id,
        assignedToName: assigneeName,
        assignedToInitials: assigneeName.slice(0, 2).toUpperCase(),
        dueDateLabel: dueDate
          ? dueDate.toLocaleDateString(activeHousehold.locale, {
              month: "short",
              day: "numeric",
            })
          : "No due date",
        priority: row.priority as TaskPriority,
        status: row.status as TaskStatus,
        recurrence: row.recurrence as RecurrenceFrequency,
        isOverdue,
      };
    });

    monthlyTotalCents = dbExpenses.reduce(
      (sum, row) => sum + row.amount_cents,
      0
    );

    weeklySpending = buildWeeklySpending(dbExpenses, activeHousehold.locale);

    expenses = dbExpenses.map((row) => {
      const payerName =
        nameMap.get(row.paid_by) ?? currentUser?.fullName ?? "Member";
      return {
        id: row.id,
        title: row.title,
        category: row.category as ExpenseCategory,
        amountCents: row.amount_cents,
        paidByName: payerName,
        paidByInitials: payerName.slice(0, 2).toUpperCase(),
        dateLabel: new Date(row.expense_date).toLocaleDateString(
          activeHousehold.locale,
          { month: "short", day: "numeric" }
        ),
        splitSummary: `Split equally (${Math.max(members.length, 1)})`,
      };
    });

    bills = (billsRes.data ?? []).map((row) => {
      const computedStatus: BillStatus =
        row.status !== "paid" && row.due_date < todayStr
          ? "overdue"
          : (row.status as BillStatus);

      return {
        id: row.id,
        title: row.title,
        category: row.category as ExpenseCategory,
        amountCents: row.amount_cents,
        dueDateLabel: `Due ${new Date(row.due_date).toLocaleDateString(
          activeHousehold.locale,
          { month: "short", day: "numeric" }
        )}`,
        status: computedStatus,
        recurrence: row.recurrence as RecurrenceFrequency,
      };
    });

    notifications = buildLiveNotifications(
      tasks,
      bills,
      invitations.length,
      activeHousehold.currency,
      activeHousehold.locale
    );
  }

  return (
    <DashboardShell
      household={activeHousehold}
      members={members}
      invitations={invitations}
      initialTasks={tasks}
      bills={bills}
      expenses={expenses}
      weeklySpending={weeklySpending}
      monthlyTotalCents={monthlyTotalCents}
      notifications={notifications}
      currentUser={currentUser}
      currentUserId={user?.id ?? null}
      currentUserRole={currentUserRole}
    />
  );
}

