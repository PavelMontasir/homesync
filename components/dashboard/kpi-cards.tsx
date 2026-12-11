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

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Monthly Expenses
          </CardTitle>
          <Wallet className="h-4 w-4 text-muted-foreground" />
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

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Pending Tasks
          </CardTitle>
          <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold tracking-tight">
            {pendingTasksCount}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {completedTasksCount} of {totalTasksCount} completed
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Pending Bills
          </CardTitle>
          <CreditCard className="h-4 w-4 text-muted-foreground" />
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

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Family Members
          </CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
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
