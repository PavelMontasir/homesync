"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const CURRENCY_LOCALES: Record<string, string> = {
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB",
  BDT: "en-BD",
  INR: "en-IN",
  CAD: "en-CA",
  AUD: "en-AU",
};

export interface SettingsActionResult {
  error?: string;
  success?: string;
}

export async function updateProfile(
  formData: FormData
): Promise<SettingsActionResult> {
  const fullName = String(formData.get("fullName") ?? "").trim();

  if (fullName.length < 2) {
    return { error: "Full name must be at least 2 characters." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to update your profile." };
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (profileError) {
    return { error: profileError.message };
  }

  await supabase.auth.updateUser({
    data: { full_name: fullName },
  });

  revalidatePath("/", "layout");
  return { success: "Profile updated." };
}

export async function updateHousehold(
  formData: FormData
): Promise<SettingsActionResult> {
  const householdId = String(formData.get("householdId") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const currency = String(formData.get("currency") ?? "USD")
    .trim()
    .toUpperCase();

  if (!householdId || name.length < 2) {
    return { error: "Household name must be at least 2 characters." };
  }

  const locale = CURRENCY_LOCALES[currency] ?? "en-US";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to update household settings." };
  }

  const { error } = await supabase
    .from("households")
    .update({
      name,
      currency,
      locale,
      updated_at: new Date().toISOString(),
    })
    .eq("id", householdId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { success: "Household settings saved." };
}
