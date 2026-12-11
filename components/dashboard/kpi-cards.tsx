import { CheckCircle2, CreditCard, Users, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

interface KpiCardsProps {
  monthlyTotalCents: number;
  pendingTasksCount: number;
  totalTasksCount: number;
  unpaidBillsTotalCents: number;
  unpaidBillsCount: number;
  membersCount: number;
  currency: string;
  locale: string;
}

export function KpiCards({
  monthlyTotalCents,
  pendingTasksCount,
  totalTasksCount,
  unpaidBillsTotalCents,
  unpaidBillsCount,
  membersCount,
  currency,
  locale,
}: KpiCardsProps) {
  const completedTasksCount = totalTasksCount - pendingTasksCount;
  const completionPct =
    totalTasksCount > 0
      ? Math.round((completedTasksCount / totalTasksCount) * 100)
      : 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card
        className="glass-interactive animate-fade-up"
        style={{ animationDelay: "0ms" }}
      >
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Monthly Expenses
          </CardTitle>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-500/12 text-teal-700 ring-1 ring-teal-500/20 transition-transform duration-300 group-hover/card:scale-110 dark:bg-teal-400/15 dark:text-teal-300">
            <Wallet className="h-4 w-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold tracking-tight">
            {formatCurrency(monthlyTotalCents, currency, locale)}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Shared household spend this month
          </p>
        </CardContent>
      </Card>

      <Card
        className="glass-interactive animate-fade-up"
        style={{ animationDelay: "60ms" }}
      >
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Pending Tasks
          </CardTitle>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-700 ring-1 ring-emerald-500/20 transition-transform duration-300 group-hover/card:scale-110 dark:bg-emerald-400/15 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl font-bold tracking-tight">
              {pendingTasksCount}
            </div>
            <span className="text-xs font-medium text-teal-700 dark:text-teal-300">
              {completionPct}% done
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-teal-950/10 dark:bg-teal-100/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 transition-all duration-500 ease-out dark:from-teal-400 dark:to-emerald-400"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {completedTasksCount} of {totalTasksCount} completed
          </p>
        </CardContent>
      </Card>

      <Card
        className="glass-interactive animate-fade-up"
        style={{ animationDelay: "120ms" }}
      >
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Pending Bills
          </CardTitle>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/12 text-amber-700 ring-1 ring-amber-500/20 transition-transform duration-300 group-hover/card:scale-110 dark:bg-amber-400/15 dark:text-amber-300">
            <CreditCard className="h-4 w-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold tracking-tight">
            {formatCurrency(unpaidBillsTotalCents, currency, locale)}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {unpaidBillsCount} upcoming{" "}
            {unpaidBillsCount === 1 ? "bill" : "bills"} unpaid
          </p>
        </CardContent>
      </Card>

      <Card
        className="glass-interactive animate-fade-up"
        style={{ animationDelay: "180ms" }}
      >
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Family Members
          </CardTitle>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-700 ring-1 ring-indigo-500/20 transition-transform duration-300 group-hover/card:scale-110 dark:bg-indigo-400/15 dark:text-indigo-300">
            <Users className="h-4 w-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold tracking-tight">{membersCount}</div>
          <p className="mt-1 text-xs text-muted-foreground">
            Active in this household
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
