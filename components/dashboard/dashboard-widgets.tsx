"use client";

import { useRef, useState, useTransition } from "react";
import { AlertCircle, Plus, ReceiptText, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  BillItem,
  ExpenseItem,
  HouseholdMember,
  TaskItem,
} from "@/types/homesync";

interface TaskListCardProps {
  householdId: string;
  tasks: TaskItem[];
  isAuthenticated: boolean;
  onToggleTask: (taskId: string) => void;
  onCreateTask?: (formData: FormData) => Promise<{ error?: string }>;
  onDeleteTask?: (taskId: string) => Promise<{ error?: string }>;
}

export function TaskListCard({
  householdId,
  tasks,
  isAuthenticated,
  onToggleTask,
  onCreateTask,
  onDeleteTask,
}: TaskListCardProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const completedCount = tasks.filter((t) => t.status === "completed").length;
  const progressPercent =
    tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const handleAddSubmit = (formData: FormData) => {
    if (!onCreateTask) return;
    setFormError(null);
    startTransition(async () => {
      const result = await onCreateTask(formData);
      if (result?.error) {
        setFormError(result.error);
      } else {
        formRef.current?.reset();
      }
    });
  };

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">Household Tasks</CardTitle>
            <CardDescription>
              {isAuthenticated
                ? "Create, check off, or remove tasks saved to your household"
                : "Demo mode: check off tasks to preview progress"}
            </CardDescription>
          </div>
          <Badge variant="secondary">{progressPercent}% done</Badge>
        </div>
        <Progress value={progressPercent} className="mt-3 h-2" />
      </CardHeader>

      <CardContent className="space-y-4">
        {isAuthenticated && onCreateTask && (
          <form
            ref={formRef}
            action={handleAddSubmit}
            className="flex flex-col gap-2 rounded-lg border border-border bg-muted/30 p-3 sm:flex-row"
          >
            <input type="hidden" name="householdId" value={householdId} />
            <Input
              name="title"
              placeholder="Add a new household task..."
              required
              minLength={2}
              className="flex-1 bg-background"
            />
            <select
              name="priority"
              defaultValue="medium"
              aria-label="Task priority"
              className="h-9 rounded-md border border-input bg-background px-2.5 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <Input
              name="dueDate"
              type="date"
              aria-label="Due date"
              className="w-full sm:w-36 bg-background"
            />
            <Button type="submit" size="sm" disabled={isPending} className="h-9">
              <Plus className="mr-1 h-4 w-4" />
              {isPending ? "Adding..." : "Add"}
            </Button>
          </form>
        )}

        {formError && (
          <p className="text-xs text-destructive">{formError}</p>
        )}

        <div className="space-y-3">
          {tasks.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              {isAuthenticated
                ? "No tasks yet. Add your first household task above!"
                : "No tasks match your current filter."}
            </p>
          ) : (
            tasks.map((task) => {
              const isCompleted = task.status === "completed";
              return (
                <div
                  key={task.id}
                  className={cn(
                    "flex items-start justify-between gap-3 rounded-lg border border-border p-3 transition-colors",
                    isCompleted ? "bg-muted/40 opacity-75" : "bg-background"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id={`task-${task.id}`}
                      checked={isCompleted}
                      onCheckedChange={() => onToggleTask(task.id)}
                      className="mt-0.5"
                    />
                    <div className="space-y-1">
                      <label
                        htmlFor={`task-${task.id}`}
                        className={cn(
                          "cursor-pointer text-sm font-medium leading-none",
                          isCompleted && "line-through text-muted-foreground"
                        )}
                      >
                        {task.title}
                      </label>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>{task.assignedToName}</span>
                        <span>&bull;</span>
                        <span
                          className={cn(
                            task.isOverdue &&
                              !isCompleted &&
                              "font-medium text-destructive inline-flex items-center gap-1"
                          )}
                        >
                          {task.isOverdue && !isCompleted && (
                            <AlertCircle className="h-3 w-3" />
                          )}
                          {task.dueDateLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Badge
                      variant={
                        task.priority === "high"
                          ? "destructive"
                          : task.priority === "medium"
                            ? "secondary"
                            : "outline"
                      }
                      className="capitalize"
                    >
                      {task.priority}
                    </Badge>
                    {isAuthenticated && onDeleteTask && (
                      <button
                        type="button"
                        aria-label={`Delete ${task.title}`}
                        onClick={() => onDeleteTask(task.id)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}

interface UpcomingBillsCardProps {
  bills: BillItem[];
  currency: string;
  locale: string;
}

export function UpcomingBillsCard({
  bills,
  currency,
  locale,
}: UpcomingBillsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Upcoming Bills</CardTitle>
        <CardDescription>Recurring utilities and household dues</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {bills.map((bill) => (
          <div
            key={bill.id}
            className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
          >
            <div>
              <p className="text-sm font-medium text-foreground">{bill.title}</p>
              <p className="text-xs text-muted-foreground">
                {bill.dueDateLabel} &bull; {bill.recurrence}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold">
                {formatCurrency(bill.amountCents, currency, locale)}
              </p>
              <Badge
                variant={bill.status === "paid" ? "secondary" : "outline"}
                className="mt-1 capitalize text-[11px]"
              >
                {bill.status}
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

interface FamilyOverviewCardProps {
  members: HouseholdMember[];
  currency: string;
  locale: string;
}

export function FamilyOverviewCard({
  members,
  currency,
  locale,
}: FamilyOverviewCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Family Members</CardTitle>
        <CardDescription>Roles, active tasks, and net balances</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {members.map((member) => {
          const isPositive = member.balanceCents > 0;
          const isNegative = member.balanceCents < 0;

          return (
            <div
              key={member.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
            >
              <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarFallback
                    className={cn("text-xs font-semibold", member.avatarColor)}
                  >
                    {member.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{member.name}</p>
                    <Badge variant="outline" className="capitalize text-[10px]">
                      {member.role}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {member.pendingTasksCount} pending tasks
                  </p>
                </div>
              </div>
              <div className="text-right text-xs font-medium">
                {isPositive && (
                  <span className="text-emerald-600">
                    +{formatCurrency(member.balanceCents, currency, locale)}
                  </span>
                )}
                {isNegative && (
                  <span className="text-destructive">
                    {formatCurrency(member.balanceCents, currency, locale)}
                  </span>
                )}
                {!isPositive && !isNegative && (
                  <span className="text-muted-foreground">Settled</span>
                )}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

interface RecentTransactionsCardProps {
  expenses: ExpenseItem[];
  currency: string;
  locale: string;
}

export function RecentTransactionsCard({
  expenses,
  currency,
  locale,
}: RecentTransactionsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Recent Transactions</CardTitle>
        <CardDescription>Latest shared household expenses</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {expenses.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No expenses match your search.
          </p>
        ) : (
          expenses.map((expense) => (
            <div
              key={expense.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <ReceiptText className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium">{expense.title}</p>
                  <p className="text-xs text-muted-foreground">
                    Paid by {expense.paidByName} &bull; {expense.dateLabel}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">
                  {formatCurrency(expense.amountCents, currency, locale)}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {expense.splitSummary}
                </p>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
