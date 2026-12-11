"use client";

import { useState, useTransition } from "react";
import { Home } from "lucide-react";
import { createHousehold } from "@/app/onboarding/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const CURRENCIES = [
  { code: "USD", label: "USD ($) — US Dollar" },
  { code: "EUR", label: "EUR (€) — Euro" },
  { code: "GBP", label: "GBP (£) — British Pound" },
  { code: "BDT", label: "BDT (৳) — Bangladeshi Taka" },
  { code: "INR", label: "INR (₹) — Indian Rupee" },
  { code: "CAD", label: "CAD ($) — Canadian Dollar" },
  { code: "AUD", label: "AUD ($) — Australian Dollar" },
];

export function CreateHouseholdForm() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    setError(null);
    startTransition(async () => {
      const result = await createHousehold(formData);
      if (result?.error) {
        setError(result.error);
      }
    });
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-2 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
          <Home className="h-5 w-5" />
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight">
          Set up your household
        </CardTitle>
        <CardDescription>
          Create your shared workspace to organize tasks, bills, and expenses
        </CardDescription>
      </CardHeader>

      <form action={handleSubmit}>
        <CardContent className="space-y-4">
          {error && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="name" className="text-sm font-medium">
              Household name
            </label>
            <Input
              id="name"
              name="name"
              type="text"
              placeholder="e.g., The Rahman Family or Apartment 4B"
              required
              minLength={2}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="currency" className="text-sm font-medium">
              Default currency
            </label>
            <select
              id="currency"
              name="currency"
              defaultValue="USD"
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </CardContent>

        <CardFooter className="pt-2">
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Creating household..." : "Create household"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
