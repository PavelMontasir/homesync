"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { RecurrenceFrequency, TaskPriority, TaskStatus } from "@/types/homesync";

export interface TaskActionResult {
  error?: string;
}

export async function createTask(formData: FormData): Promise<TaskActionResult> {
  const householdId = String(formData.get("householdId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const priority = String(formData.get("priority") ?? "medium") as TaskPriority;
  const recurrence = String(formData.get("recurrence") ?? "none") as RecurrenceFrequency;
  const dueDateRaw = String(formData.get("dueDate") ?? "").trim();

  if (!householdId) {
    return { error: "Missing household context." };
  }
  if (title.length < 2) {
    return { error: "Task title must be at least 2 characters." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to create tasks." };
  }

  const { data: membership } = await supabase
    .from("household_members")
    .select("role")
    .eq("household_id", householdId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership) {
    return { error: "You do not have access to this household." };
  }

  const { error } = await supabase.from("tasks").insert({
    household_id: householdId,
    title,
    priority,
    recurrence,
    assigned_to: user.id,
    created_by: user.id,
    due_date: dueDateRaw ? new Date(dueDateRaw).toISOString() : null,
    status: "pending",
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  return {};
}

export async function toggleTaskStatus(
  taskId: string,
  currentStatus: TaskStatus
): Promise<TaskActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to update tasks." };
  }

  const nextStatus: TaskStatus =
    currentStatus === "completed" ? "pending" : "completed";

  const { error } = await supabase
    .from("tasks")
    .update({
      status: nextStatus,
      completed_at: nextStatus === "completed" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", taskId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  return {};
}

export async function deleteTask(taskId: string): Promise<TaskActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to delete tasks." };
  }

  const { error } = await supabase.from("tasks").delete().eq("id", taskId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  return {};
}

