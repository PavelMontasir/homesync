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
      {/* Block 1: Burnished Bronze */}
      <Card
        className="glass-interactive animate-fade-up relative overflow-hidden bg-gradient-to-br from-amber-900/[0.06] via-card to-card hover:from-amber-800/[0.11] dark:from-amber-400/[0.09] dark:via-card dark:to-card dark:hover:from-amber-300/[0.15]"
        style={{ animationDelay: "0ms" }}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-700/45 to-transparent opacity-60 transition-opacity duration-300 group-hover/card:opacity-100 dark:via-amber-300/50" />
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Monthly Expenses
          </CardTitle>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-800/12 text-amber-900 ring-1 ring-amber-800/20 transition-transform duration-300 group-hover/card:scale-110 dark:bg-amber-300/15 dark:text-amber-200 dark:ring-amber-300/25">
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

      {/* Block 2: Muted Sage / Olive */}
      <Card
        className="glass-interactive animate-fade-up relative overflow-hidden bg-gradient-to-br from-emerald-900/[0.06] via-card to-card hover:from-emerald-800/[0.11] dark:from-emerald-400/[0.09] dark:via-card dark:to-card dark:hover:from-emerald-300/[0.15]"
        style={{ animationDelay: "60ms" }}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-700/45 to-transparent opacity-60 transition-opacity duration-300 group-hover/card:opacity-100 dark:via-emerald-300/50" />
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Pending Tasks
          </CardTitle>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-800/12 text-emerald-900 ring-1 ring-emerald-800/20 transition-transform duration-300 group-hover/card:scale-110 dark:bg-emerald-300/15 dark:text-emerald-200 dark:ring-emerald-300/25">
            <CheckCircle2 className="h-4 w-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl font-bold tracking-tight">
              {pendingTasksCount}
            </div>
            <span className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
              {completionPct}% done
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-emerald-950/10 dark:bg-emerald-100/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-700 to-teal-600 transition-all duration-500 ease-out dark:from-emerald-400 dark:to-teal-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {completedTasksCount} of {totalTasksCount} completed
          </p>
        </CardContent>
      </Card>

      {/* Block 3: Warm Terracotta / Ochre */}
      <Card
        className="glass-interactive animate-fade-up relative overflow-hidden bg-gradient-to-br from-orange-900/[0.06] via-card to-card hover:from-orange-800/[0.11] dark:from-orange-400/[0.09] dark:via-card dark:to-card dark:hover:from-orange-300/[0.15]"
        style={{ animationDelay: "120ms" }}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-orange-700/45 to-transparent opacity-60 transition-opacity duration-300 group-hover/card:opacity-100 dark:via-orange-300/50" />
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Pending Bills
          </CardTitle>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-800/12 text-orange-900 ring-1 ring-orange-800/20 transition-transform duration-300 group-hover/card:scale-110 dark:bg-orange-300/15 dark:text-orange-200 dark:ring-orange-300/25">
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

      {/* Block 4: Editorial Slate / Warm Indigo */}
      <Card
        className="glass-interactive animate-fade-up relative overflow-hidden bg-gradient-to-br from-slate-800/[0.06] via-card to-card hover:from-slate-700/[0.11] dark:from-indigo-300/[0.09] dark:via-card dark:to-card dark:hover:from-indigo-300/[0.15]"
        style={{ animationDelay: "180ms" }}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-slate-600/45 to-transparent opacity-60 transition-opacity duration-300 group-hover/card:opacity-100 dark:via-indigo-300/50" />
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Family Members
          </CardTitle>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-800/12 text-slate-800 ring-1 ring-slate-800/20 transition-transform duration-300 group-hover/card:scale-110 dark:bg-indigo-300/15 dark:text-indigo-200 dark:ring-indigo-300/25">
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
