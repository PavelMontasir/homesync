"use client";

import { useRef, useState, useTransition } from "react";
import { Check, Plus, RotateCcw, Trash2 } from "lucide-react";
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
import type { BillItem } from "@/types/homesync";

const BILL_CATEGORIES = [
  { value: "electricity", label: "Electricity" },
  { value: "water", label: "Water" },
  { value: "internet", label: "Internet" },
  { value: "rent", label: "Rent" },
  { value: "maintenance", label: "Maintenance" },
  { value: "other", label: "Other" },
];

interface BillsPanelProps {
  householdId: string;
  bills: BillItem[];
  currency: string;
  locale: string;
  isAuthenticated: boolean;
  showCreateForm?: boolean;
  onCreateBill?: (formData: FormData) => Promise<{ error?: string }>;
  onToggleBill?: (billId: string) => void;
  onDeleteBill?: (billId: string) => Promise<{ error?: string }>;
}

export function BillsPanel({
  householdId,
  bills,
  currency,
  locale,
  isAuthenticated,
  showCreateForm = false,
  onCreateBill,
  onToggleBill,
  onDeleteBill,
}: BillsPanelProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    if (!onCreateBill) return;
    setFormError(null);
    startTransition(async () => {
      const result = await onCreateBill(formData);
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
        <CardTitle className="text-base">Upcoming Bills</CardTitle>
        <CardDescription>
          {isAuthenticated
            ? "Track recurring utilities, due dates, and payment status"
            : "Recurring utilities and household dues (demo data)"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isAuthenticated && showCreateForm && onCreateBill && (
          <form
            ref={formRef}
            action={handleSubmit}
            className="grid gap-2 rounded-lg border border-border bg-muted/30 p-3 sm:grid-cols-12"
          >
            <input type="hidden" name="householdId" value={householdId} />
            <Input
              name="title"
              placeholder="Bill name (e.g., Electric Bill)"
              required
              minLength={2}
              className="bg-background sm:col-span-4"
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
            <Input
              name="dueDate"
              type="date"
              aria-label="Bill due date"
              required
              className="bg-background sm:col-span-2"
            />
            <select
              name="category"
              defaultValue="electricity"
              aria-label="Bill category"
              className="h-9 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:col-span-2"
            >
              {BILL_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <input type="hidden" name="recurrence" value="monthly" />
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
          {bills.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              {isAuthenticated
                ? "No bills added yet. Open the Bills tab to add your first utility or rent bill."
                : "No bills to display."}
            </p>
          ) : (
            bills.map((bill) => {
              const isPaid = bill.status === "paid";
              const isOverdue = bill.status === "overdue";

              return (
                <div
                  key={bill.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {bill.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {bill.dueDateLabel} &bull; {bill.recurrence}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <p className="text-sm font-semibold">
                        {formatCurrency(bill.amountCents, currency, locale)}
                      </p>
                      <Badge
                        variant={
                          isOverdue
                            ? "destructive"
                            : isPaid
                              ? "secondary"
                              : "outline"
                        }
                        className="mt-1 capitalize text-[11px]"
                      >
                        {bill.status}
                      </Badge>
                    </div>

                    {isAuthenticated && onToggleBill && (
                      <button
                        type="button"
                        title={isPaid ? "Mark as unpaid" : "Mark as paid"}
                        aria-label={isPaid ? "Mark as unpaid" : "Mark as paid"}
                        onClick={() => onToggleBill(bill.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-foreground transition-colors hover:bg-muted"
                      >
                        {isPaid ? (
                          <RotateCcw className="h-3.5 w-3.5" />
                        ) : (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        )}
                      </button>
                    )}

                    {isAuthenticated && onDeleteBill && (
                      <button
                        type="button"
                        aria-label={`Delete ${bill.title}`}
                        onClick={() => onDeleteBill(bill.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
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
