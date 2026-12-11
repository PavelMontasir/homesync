"use client";
import { EditorialHomeIllustration } from "./editorial-illustrations";

import { useMemo, useOptimistic, useState, useTransition } from "react";
import { createBill, deleteBill, toggleBillStatus } from "@/app/bills/actions";
import { createExpense, deleteExpense } from "@/app/expenses/actions";
import {
  createInvitation,
  removeMember,
  revokeInvitation,
  updateMemberRole,
} from "@/app/family/actions";
import { updateHousehold, updateProfile } from "@/app/settings/actions";
import {
  createTask,
  deleteTask,
  toggleTaskStatus,
} from "@/app/tasks/actions";
import { AppSidebar } from "@/components/layout/app-sidebar";
import {
  AppTopbar,
  type CurrentUserSummary,
} from "@/components/layout/app-topbar";
import type { NavSectionId } from "@/components/layout/nav-items";
import { KpiCards } from "@/components/dashboard/kpi-cards";
import { SpendingChart } from "@/components/dashboard/spending-chart";
import { ExpensesPanel } from "@/components/dashboard/expenses-panel";
import { BillsPanel } from "@/components/dashboard/bills-panel";
import {
  FamilyPanel,
  type InvitationItem,
} from "@/components/dashboard/family-panel";
import { SettingsPanel } from "@/components/dashboard/settings-panel";
import {
  FamilyOverviewCard,
  TaskListCard,
} from "@/components/dashboard/dashboard-widgets";
import type {
  BillItem,
  ExpenseItem,
  Household,
  HouseholdMember,
  MemberRole,
  NotificationItem,
  TaskItem,
  WeeklySpendPoint,
} from "@/types/homesync";

interface DashboardShellProps {
  household: Household;
  members: HouseholdMember[];
  invitations: InvitationItem[];
  initialTasks: TaskItem[];
  bills: BillItem[];
  expenses: ExpenseItem[];
  weeklySpending: WeeklySpendPoint[];
  monthlyTotalCents: number;
  notifications: NotificationItem[];
  currentUser: CurrentUserSummary | null;
  currentUserId: string | null;
  currentUserRole: MemberRole | null;
}

type OptimisticTaskAction =
  | { type: "toggle"; taskId: string }
  | { type: "delete"; taskId: string };

type OptimisticBillAction =
  | { type: "toggle"; billId: string }
  | { type: "delete"; billId: string };

export function DashboardShell({
  household,
  members,
  invitations,
  initialTasks,
  bills,
  expenses,
  weeklySpending,
  monthlyTotalCents,
  notifications,
  currentUser,
  currentUserId,
  currentUserRole,
}: DashboardShellProps) {
  const [activeSection, setActiveSection] = useState<NavSectionId>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [, startTransition] = useTransition();

  const isAuthenticated = Boolean(currentUser);

  const [demoTasks, setDemoTasks] = useState<TaskItem[]>(initialTasks);
  const [optimisticTasks, applyOptimisticTask] = useOptimistic(
    initialTasks,
    (state: TaskItem[], action: OptimisticTaskAction) => {
      if (action.type === "delete") {
        return state.filter((task) => task.id !== action.taskId);
      }
      return state.map((task) =>
        task.id === action.taskId
          ? {
              ...task,
              status: task.status === "completed" ? "pending" : "completed",
            }
          : task
      );
    }
  );

  const [optimisticExpenses, removeOptimisticExpense] = useOptimistic(
    expenses,
    (state: ExpenseItem[], expenseId: string) =>
      state.filter((e) => e.id !== expenseId)
  );

  const [optimisticBills, applyOptimisticBill] = useOptimistic(
    bills,
    (state: BillItem[], action: OptimisticBillAction) => {
      if (action.type === "delete") {
        return state.filter((bill) => bill.id !== action.billId);
      }
      return state.map((bill) =>
        bill.id === action.billId
          ? {
              ...bill,
              status: bill.status === "paid" ? "unpaid" : "paid",
            }
          : bill
      );
    }
  );

  const tasks = isAuthenticated ? optimisticTasks : demoTasks;
  const activeExpenses = isAuthenticated ? optimisticExpenses : expenses;
  const activeBills = isAuthenticated ? optimisticBills : bills;

  const handleToggleTask = (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;

    if (!isAuthenticated) {
      setDemoTasks((prev) =>
        prev.map((task) =>
          task.id === taskId
            ? {
                ...task,
                status: task.status === "completed" ? "pending" : "completed",
              }
            : task
        )
      );
      return;
    }

    startTransition(async () => {
      applyOptimisticTask({ type: "toggle", taskId });
      await toggleTaskStatus(taskId, target.status);
    });
  };

  const handleDeleteTask = async (taskId: string) => {
    startTransition(async () => {
      applyOptimisticTask({ type: "delete", taskId });
      await deleteTask(taskId);
    });
    return {};
  };

  const handleDeleteExpense = async (expenseId: string) => {
    startTransition(async () => {
      removeOptimisticExpense(expenseId);
      await deleteExpense(expenseId);
    });
    return {};
  };

  const handleToggleBill = (billId: string) => {
    const target = activeBills.find((b) => b.id === billId);
    if (!target || !isAuthenticated) return;

    startTransition(async () => {
      applyOptimisticBill({ type: "toggle", billId });
      await toggleBillStatus(billId, target.status);
    });
  };

  const handleDeleteBill = async (billId: string) => {
    startTransition(async () => {
      applyOptimisticBill({ type: "delete", billId });
      await deleteBill(billId);
    });
    return {};
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredTasks = useMemo(() => {
    if (!normalizedQuery) return tasks;
    return tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(normalizedQuery) ||
        t.assignedToName.toLowerCase().includes(normalizedQuery)
    );
  }, [tasks, normalizedQuery]);

  const filteredExpenses = useMemo(() => {
    if (!normalizedQuery) return activeExpenses;
    return activeExpenses.filter(
      (e) =>
        e.title.toLowerCase().includes(normalizedQuery) ||
        e.paidByName.toLowerCase().includes(normalizedQuery) ||
        e.category.toLowerCase().includes(normalizedQuery)
    );
  }, [activeExpenses, normalizedQuery]);

  const filteredBills = useMemo(() => {
    if (!normalizedQuery) return activeBills;
    return activeBills.filter(
      (b) =>
        b.title.toLowerCase().includes(normalizedQuery) ||
        b.category.toLowerCase().includes(normalizedQuery)
    );
  }, [activeBills, normalizedQuery]);

  const pendingTasksCount = tasks.filter((t) => t.status === "pending").length;
  const unpaidBills = activeBills.filter((b) => b.status !== "paid");
  const unpaidBillsTotalCents = unpaidBills.reduce(
    (sum, bill) => sum + bill.amountCents,
    0
  );

  const welcomeName = currentUser?.fullName?.split(" ")[0] || "Sarah";

  return (
    <div className="flex min-h-screen bg-transparent">
      <div className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <AppSidebar
            householdName={household.name}
            activeSection={activeSection}
            onSelectSection={setActiveSection}
            pendingTasksCount={pendingTasksCount}
            unpaidBillsCount={unpaidBills.length}
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col min-w-0">
        <AppTopbar
          householdName={household.name}
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          notifications={notifications}
          pendingTasksCount={pendingTasksCount}
          unpaidBillsCount={unpaidBills.length}
          currentUser={currentUser}
        />

        <main className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
          {activeSection === "overview" ? (
            <>
              <div className="glass-surface animate-fade-up relative overflow-hidden flex items-center justify-between gap-6 rounded-2xl px-6 py-5 bg-gradient-to-r from-amber-900/[0.06] via-card to-emerald-900/[0.05] dark:from-amber-400/[0.08] dark:via-card dark:to-emerald-400/[0.06]">
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
                      Household Overview
                    </span>
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                      Welcome back, {welcomeName}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                      Here is what is happening across {household.name} today.
                    </p>
                  </div>
                  <EditorialHomeIllustration className="hidden h-24 w-36 shrink-0 text-foreground/80 sm:block" />
                </div>

              <KpiCards
                monthlyTotalCents={monthlyTotalCents}
                pendingTasksCount={pendingTasksCount}
                totalTasksCount={tasks.length}
                unpaidBillsTotalCents={unpaidBillsTotalCents}
                unpaidBillsCount={unpaidBills.length}
                membersCount={members.length}
                currency={household.currency}
                locale={household.locale}
              />

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <TaskListCard
                    householdId={household.id}
                    tasks={filteredTasks}
                    isAuthenticated={isAuthenticated}
                    onToggleTask={handleToggleTask}
                    onCreateTask={createTask}
                    onDeleteTask={handleDeleteTask}
                  />
                </div>
                <div className="space-y-6 lg:col-span-5">
                  <SpendingChart
                    data={weeklySpending}
                    currency={household.currency}
                    locale={household.locale}
                  />
                  <BillsPanel
                    householdId={household.id}
                    bills={filteredBills}
                    currency={household.currency}
                    locale={household.locale}
                    isAuthenticated={isAuthenticated}
                    onToggleBill={handleToggleBill}
                    onDeleteBill={handleDeleteBill}
                  />
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <FamilyOverviewCard
                  members={members}
                  currency={household.currency}
                  locale={household.locale}
                />
                <ExpensesPanel
                  householdId={household.id}
                  expenses={filteredExpenses}
                  currency={household.currency}
                  locale={household.locale}
                  isAuthenticated={isAuthenticated}
                  onCreateExpense={createExpense}
                  onDeleteExpense={handleDeleteExpense}
                />
              </div>
            </>
          ) : activeSection === "tasks" ? (
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
                <p className="text-sm text-muted-foreground">
                  Manage and track all chores for {household.name}.
                </p>
              </div>
              <TaskListCard
                householdId={household.id}
                tasks={filteredTasks}
                isAuthenticated={isAuthenticated}
                onToggleTask={handleToggleTask}
                onCreateTask={createTask}
                onDeleteTask={handleDeleteTask}
              />
            </div>
          ) : activeSection === "expenses" ? (
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Expenses</h1>
                <p className="text-sm text-muted-foreground">
                  Track and split shared spending across {household.name}.
                </p>
              </div>
              <ExpensesPanel
                householdId={household.id}
                expenses={filteredExpenses}
                currency={household.currency}
                locale={household.locale}
                isAuthenticated={isAuthenticated}
                onCreateExpense={createExpense}
                onDeleteExpense={handleDeleteExpense}
              />
            </div>
          ) : activeSection === "bills" ? (
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Bills</h1>
                <p className="text-sm text-muted-foreground">
                  Track upcoming utilities, due dates, and paid history for{" "}
                  {household.name}.
                </p>
              </div>
              <BillsPanel
                householdId={household.id}
                bills={filteredBills}
                currency={household.currency}
                locale={household.locale}
                isAuthenticated={isAuthenticated}
                showCreateForm
                onCreateBill={createBill}
                onToggleBill={handleToggleBill}
                onDeleteBill={handleDeleteBill}
              />
            </div>
          ) : activeSection === "family" ? (
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Family</h1>
                <p className="text-sm text-muted-foreground">
                  Manage members, roles, and invitations for {household.name}.
                </p>
              </div>
              <FamilyPanel
                householdId={household.id}
                members={members}
                invitations={invitations}
                currentUserRole={currentUserRole}
                currentUserId={currentUserId}
                isAuthenticated={isAuthenticated}
                onInviteMember={createInvitation}
                onRevokeInvitation={revokeInvitation}
                onUpdateRole={updateMemberRole}
                onRemoveMember={removeMember}
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
                <p className="text-sm text-muted-foreground">
                  Manage your profile, household preferences, and theme.
                </p>
              </div>
              <SettingsPanel
                household={household}
                currentUser={currentUser}
                currentUserRole={currentUserRole}
                isAuthenticated={isAuthenticated}
                onUpdateProfile={updateProfile}
                onUpdateHousehold={updateHousehold}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}



