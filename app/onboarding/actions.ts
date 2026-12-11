"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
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

export interface CreateHouseholdResult {
  error?: string;
}

export async function createHousehold(
  formData: FormData
): Promise<CreateHouseholdResult> {
  const name = String(formData.get("name") ?? "").trim();
  const currency = String(formData.get("currency") ?? "USD").trim().toUpperCase();

  if (name.length < 2) {
    return { error: "Please enter a household name (at least 2 characters)." };
  }

  const locale = CURRENCY_LOCALES[currency] ?? "en-US";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // 1. Insert the new household
  const { data: household, error: householdError } = await supabase
    .from("households")
    .insert({
      name,
      currency,
      locale,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (householdError || !household) {
    return {
      error: householdError?.message ?? "Could not create household.",
    };
  }

  // 2. Add the creator as the household owner
  const { error: memberError } = await supabase
    .from("household_members")
    .insert({
      household_id: household.id,
      user_id: user.id,
      role: "owner",
    });

  if (memberError) {
    return { error: memberError.message };
  }

  revalidatePath("/", "layout");
  redirect("/");
}
