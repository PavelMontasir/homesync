"use server";

import { revalidatePath } from "next/cache";
import { calculateEqualSplit } from "@/lib/finance";
import { createClient } from "@/lib/supabase/server";
import type { ExpenseCategory } from "@/types/homesync";

export interface ExpenseActionResult {
  error?: string;
}

export async function createExpense(
  formData: FormData
): Promise<ExpenseActionResult> {
  const householdId = String(formData.get("householdId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const category = String(
    formData.get("category") ?? "other"
  ) as ExpenseCategory;
  const amountRaw = Number(formData.get("amount") ?? 0);
  const expenseDate =
    String(formData.get("expenseDate") ?? "").trim() ||
    new Date().toISOString().slice(0, 10);

  if (!householdId) {
    return { error: "Missing household context." };
  }
  if (title.length < 2) {
    return { error: "Expense title must be at least 2 characters." };
  }
  if (!Number.isFinite(amountRaw) || amountRaw <= 0) {
    return { error: "Please enter a valid amount greater than 0." };
  }

  const amountCents = Math.round(amountRaw * 100);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to add expenses." };
  }

  // 1. Insert expense record
  const { data: expense, error: expenseError } = await supabase
    .from("expenses")
    .insert({
      household_id: householdId,
      title,
      category,
      amount_cents: amountCents,
      paid_by: user.id,
      expense_date: expenseDate,
      split_type: "equal",
    })
    .select("id")
    .single();

  if (expenseError || !expense) {
    return { error: expenseError?.message ?? "Could not save expense." };
  }

  // 2. Fetch current household members and create exact equal splits
  const { data: members } = await supabase
    .from("household_members")
    .select("user_id")
    .eq("household_id", householdId);

  const memberIds = (members ?? []).map((m) => m.user_id);
  const splits = calculateEqualSplit(amountCents, memberIds);

  if (splits.length > 0) {
    const { error: splitError } = await supabase.from("expense_splits").insert(
      splits.map((s) => ({
        expense_id: expense.id,
        user_id: s.userId,
        amount_cents: s.amountCents,
        is_settled: s.userId === user.id,
      }))
    );

    if (splitError) {
      return { error: splitError.message };
    }
  }

  revalidatePath("/");
  return {};
}

export async function deleteExpense(
  expenseId: string
): Promise<ExpenseActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to delete expenses." };
  }

  const { error } = await supabase
    .from("expenses")
    .delete()
    .eq("id", expenseId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  return {};
}
