"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { BillStatus, ExpenseCategory, RecurrenceFrequency } from "@/types/homesync";

export interface BillActionResult {
  error?: string;
}

export async function createBill(formData: FormData): Promise<BillActionResult> {
  const householdId = String(formData.get("householdId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "other") as ExpenseCategory;
  const amountRaw = Number(formData.get("amount") ?? 0);
  const dueDate = String(formData.get("dueDate") ?? "").trim();
  const recurrence = String(
    formData.get("recurrence") ?? "monthly"
  ) as RecurrenceFrequency;

  if (!householdId) {
    return { error: "Missing household context." };
  }
  if (title.length < 2) {
    return { error: "Bill title must be at least 2 characters." };
  }
  if (!Number.isFinite(amountRaw) || amountRaw <= 0) {
    return { error: "Please enter a valid bill amount greater than 0." };
  }
  if (!dueDate) {
    return { error: "Please select a due date." };
  }

  const amountCents = Math.round(amountRaw * 100);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to add bills." };
  }

  const { error } = await supabase.from("bills").insert({
    household_id: householdId,
    title,
    category,
    amount_cents: amountCents,
    due_date: dueDate,
    status: "unpaid",
    recurrence,
    created_by: user.id,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  return {};
}

export async function toggleBillStatus(
  billId: string,
  currentStatus: BillStatus
): Promise<BillActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to update bills." };
  }

  const nextStatus: BillStatus = currentStatus === "paid" ? "unpaid" : "paid";

  const { error } = await supabase
    .from("bills")
    .update({
      status: nextStatus,
      paid_at: nextStatus === "paid" ? new Date().toISOString() : null,
      paid_by: nextStatus === "paid" ? user.id : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", billId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  return {};
}

export async function deleteBill(billId: string): Promise<BillActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to delete bills." };
  }

  const { error } = await supabase.from("bills").delete().eq("id", billId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  return {};
}
