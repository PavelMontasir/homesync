"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { MemberRole } from "@/types/homesync";

export interface FamilyActionResult {
  error?: string;
}

export async function createInvitation(
  formData: FormData
): Promise<FamilyActionResult> {
  const householdId = String(formData.get("householdId") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = String(formData.get("role") ?? "member") as "admin" | "member";

  if (!householdId || !email || !email.includes("@")) {
    return { error: "Please enter a valid email address." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to invite members." };
  }

  const { error } = await supabase.from("household_invitations").insert({
    household_id: householdId,
    email,
    role,
    invited_by: user.id,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  return {};
}

export async function revokeInvitation(
  invitationId: string
): Promise<FamilyActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("household_invitations")
    .delete()
    .eq("id", invitationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  return {};
}

export async function updateMemberRole(
  householdId: string,
  memberUserId: string,
  role: MemberRole
): Promise<FamilyActionResult> {
  if (role === "owner") {
    return { error: "Owner role cannot be assigned here." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("household_members")
    .update({ role })
    .eq("household_id", householdId)
    .eq("user_id", memberUserId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  return {};
}

export async function removeMember(
  householdId: string,
  memberUserId: string
): Promise<FamilyActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("household_members")
    .delete()
    .eq("household_id", householdId)
    .eq("user_id", memberUserId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  return {};
}

export async function acceptInvitation(
  token: string
): Promise<FamilyActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase.rpc("accept_household_invitation", {
    p_token: token,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  redirect("/");
}
