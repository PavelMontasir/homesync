"use client";

import { useState, useTransition } from "react";
import { Moon, Save, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Household, MemberRole } from "@/types/homesync";

const CURRENCIES = [
  { code: "USD", label: "USD ($) — US Dollar" },
  { code: "EUR", label: "EUR (€) — Euro" },
  { code: "GBP", label: "GBP (£) — British Pound" },
  { code: "BDT", label: "BDT (৳) — Bangladeshi Taka" },
  { code: "INR", label: "INR (₹) — Indian Rupee" },
  { code: "CAD", label: "CAD ($) — Canadian Dollar" },
  { code: "AUD", label: "AUD ($) — Australian Dollar" },
];

interface SettingsPanelProps {
  household: Household;
  currentUser: { email: string; fullName: string } | null;
  currentUserRole: MemberRole | null;
  isAuthenticated: boolean;
  onUpdateProfile?: (
    formData: FormData
  ) => Promise<{ error?: string; success?: string }>;
  onUpdateHousehold?: (
    formData: FormData
  ) => Promise<{ error?: string; success?: string }>;
}

export function SettingsPanel({
  household,
  currentUser,
  currentUserRole,
  isAuthenticated,
  onUpdateProfile,
  onUpdateHousehold,
}: SettingsPanelProps) {
  const [profileStatus, setProfileStatus] = useState<{
    error?: string;
    success?: string;
  }>({});
  const [householdStatus, setHouseholdStatus] = useState<{
    error?: string;
    success?: string;
  }>({});
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });

  const [isProfilePending, startProfileTransition] = useTransition();
  const [isHouseholdPending, startHouseholdTransition] = useTransition();

  const canEditHousehold =
    isAuthenticated &&
    (currentUserRole === "owner" || currentUserRole === "admin");

  const handleProfileSubmit = (formData: FormData) => {
    if (!onUpdateProfile) return;
    setProfileStatus({});
    startProfileTransition(async () => {
      const res = await onUpdateProfile(formData);
      setProfileStatus(res);
    });
  };

  const handleHouseholdSubmit = (formData: FormData) => {
    if (!onUpdateHousehold) return;
    setHouseholdStatus({});
    startHouseholdTransition(async () => {
      const res = await onUpdateHousehold(formData);
      setHouseholdStatus(res);
    });
  };

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("homesync-theme", next ? "dark" : "light");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Profile Settings</CardTitle>
          <CardDescription>
            Update your display name across {household.name}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isAuthenticated && currentUser ? (
            <form action={handleProfileSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="settings-email" className="text-sm font-medium">
                  Email
                </label>
                <Input
                  id="settings-email"
                  value={currentUser.email}
                  disabled
                  className="bg-muted/50"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="settings-fullname"
                  className="text-sm font-medium"
                >
                  Full name
                </label>
                <Input
                  id="settings-fullname"
                  name="fullName"
                  defaultValue={currentUser.fullName}
                  required
                  minLength={2}
                />
              </div>

              {profileStatus.error && (
                <p className="text-xs text-destructive">{profileStatus.error}</p>
              )}
              {profileStatus.success && (
                <p className="text-xs text-emerald-600">
                  {profileStatus.success}
                </p>
              )}

              <Button type="submit" size="sm" disabled={isProfilePending}>
                <Save className="mr-1.5 h-4 w-4" />
                {isProfilePending ? "Saving..." : "Save Profile"}
              </Button>
            </form>
          ) : (
            <p className="text-sm text-muted-foreground">
              Sign in to edit your profile details.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Household Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Household Settings</CardTitle>
          <CardDescription>
            Configure your workspace name and default currency
          </CardDescription>
        </CardHeader>
        <CardContent>
          {canEditHousehold ? (
            <form action={handleHouseholdSubmit} className="space-y-4">
              <input type="hidden" name="householdId" value={household.id} />

              <div className="space-y-1.5">
                <label
                  htmlFor="settings-household-name"
                  className="text-sm font-medium"
                >
                  Household name
                </label>
                <Input
                  id="settings-household-name"
                  name="name"
                  defaultValue={household.name}
                  required
                  minLength={2}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="settings-currency"
                  className="text-sm font-medium"
                >
                  Currency
                </label>
                <select
                  id="settings-currency"
                  name="currency"
                  defaultValue={household.currency}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              {householdStatus.error && (
                <p className="text-xs text-destructive">
                  {householdStatus.error}
                </p>
              )}
              {householdStatus.success && (
                <p className="text-xs text-emerald-600">
                  {householdStatus.success}
                </p>
              )}

              <Button type="submit" size="sm" disabled={isHouseholdPending}>
                <Save className="mr-1.5 h-4 w-4" />
                {isHouseholdPending ? "Saving..." : "Save Household"}
              </Button>
            </form>
          ) : (
            <p className="text-sm text-muted-foreground">
              Only household owners and admins can update workspace settings.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>
            Switch between light and dark theme for HomeSync
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Theme mode</p>
            <p className="text-xs text-muted-foreground">
              Currently using {isDark ? "Dark" : "Light"} mode
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={toggleTheme}>
            {isDark ? (
              <>
                <Sun className="mr-1.5 h-4 w-4" />
                Switch to Light
              </>
            ) : (
              <>
                <Moon className="mr-1.5 h-4 w-4" />
                Switch to Dark
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
