"use client";

import { useRef, useState, useTransition } from "react";
import { Plus, ReceiptText, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";
import type { ExpenseItem } from "@/types/homesync";

const EXPENSE_CATEGORIES = [
  { value: "groceries", label: "Groceries" },
  { value: "electricity", label: "Electricity" },
  { value: "water", label: "Water" },
  { value: "internet", label: "Internet" },
  { value: "rent", label: "Rent" },
  { value: "transportation", label: "Transportation" },
  { value: "maintenance", label: "Maintenance" },
  { value: "entertainment", label: "Entertainment" },
  { value: "other", label: "Other" },
];

interface ExpensesPanelProps {
  householdId: string;
  expenses: ExpenseItem[];
  currency: string;
  locale: string;
  isAuthenticated: boolean;
  onCreateExpense?: (formData: FormData) => Promise<{ error?: string }>;
  onDeleteExpense?: (expenseId: string) => Promise<{ error?: string }>;
}

export function ExpensesPanel({
  householdId,
  expenses,
  currency,
  locale,
  isAuthenticated,
  onCreateExpense,
  onDeleteExpense,
}: ExpensesPanelProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    if (!onCreateExpense) return;
    setFormError(null);
    startTransition(async () => {
      const result = await onCreateExpense(formData);
      if (result?.error) {
        setFormError(result.error);
      } else {
        formRef.current?.reset();
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Shared Expenses</CardTitle>
        <CardDescription>
          {isAuthenticated
            ? "Add household expenses and split them equally among members"
            : "Latest shared household expenses (demo data)"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isAuthenticated && onCreateExpense && (
          <form
            ref={formRef}
            action={handleSubmit}
            className="grid gap-2 rounded-lg border border-border bg-muted/30 p-3 sm:grid-cols-12"
          >
            <input type="hidden" name="householdId" value={householdId} />
            <Input
              name="title"
              placeholder="Expense title (e.g., Weekly groceries)"
              required
              minLength={2}
              className="bg-background sm:col-span-5"
            />
            <Input
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Amount"
              required
              className="bg-background sm:col-span-2"
            />
            <select
              name="category"
              defaultValue="groceries"
              aria-label="Expense category"
              className="h-9 rounded-md border border-input bg-background px-2.5 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:col-span-3"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <Button
              type="submit"
              size="sm"
              disabled={isPending}
              className="h-9 sm:col-span-2"
            >
              <Plus className="mr-1 h-4 w-4" />
              {isPending ? "Saving..." : "Add"}
            </Button>
          </form>
        )}

        {formError && <p className="text-xs text-destructive">{formError}</p>}

        <div className="space-y-3">
          {expenses.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              {isAuthenticated
                ? "No expenses recorded yet. Add your first shared expense above!"
                : "No expenses match your search."}
            </p>
          ) : (
            expenses.map((expense) => (
              <div
                key={expense.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <ReceiptText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium">
                        {expense.title}
                      </p>
                      <Badge
                        variant="outline"
                        className="capitalize text-[10px] shrink-0"
                      >
                        {expense.category}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Paid by {expense.paidByName} &bull; {expense.dateLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right">
                    <p className="text-sm font-semibold">
                      {formatCurrency(expense.amountCents, currency, locale)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {expense.splitSummary}
                    </p>
                  </div>
                  {isAuthenticated && onDeleteExpense && (
                    <button
                      type="button"
                      aria-label={`Delete ${expense.title}`}
                      onClick={() => onDeleteExpense(expense.id)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
