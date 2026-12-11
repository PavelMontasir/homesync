export const instant = false;

import Link from "next/link";
import { Home } from "lucide-react";
import { acceptInvitation } from "@/app/family/actions";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface InvitePageProps {
  params: Promise<{ token: string }>;
}

export default async function InvitePage({ params }: InvitePageProps) {
  const { token } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  async function handleAccept() {
    "use server";
    await acceptInvitation(token);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-12">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="space-y-2">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <Home className="h-5 w-5" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">
            Household Invitation
          </CardTitle>
          <CardDescription>
            You have been invited to join a household on HomeSync.
          </CardDescription>
        </CardHeader>

        <CardContent className="text-sm text-muted-foreground">
          {user ? (
            <p>
              Signed in as <strong>{user.email}</strong>. Click below to join
              the household workspace.
            </p>
          ) : (
            <p>
              Please sign in or create an account first, then return to this
              invite link to join the household.
            </p>
          )}
        </CardContent>

        <CardFooter className="flex flex-col gap-2">
          {user ? (
            <form action={handleAccept} className="w-full">
              <Button type="submit" className="w-full">
                Accept &amp; Join Household
              </Button>
            </form>
          ) : (
            <div className="flex w-full gap-2">
              <Link
                href="/login"
                className="inline-flex h-9 flex-1 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium hover:bg-muted"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex h-9 flex-1 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Sign up
              </Link>
            </div>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
