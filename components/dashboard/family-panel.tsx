"use client";

import { useRef, useState, useTransition } from "react";
import { Check, Copy, MailPlus, Trash2, UserMinus } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { HouseholdMember, MemberRole } from "@/types/homesync";

export interface InvitationItem {
  id: string;
  email: string;
  role: "admin" | "member";
  token: string;
  createdAtLabel: string;
}

interface FamilyPanelProps {
  householdId: string;
  members: HouseholdMember[];
  invitations: InvitationItem[];
  currentUserRole: MemberRole | null;
  currentUserId: string | null;
  isAuthenticated: boolean;
  onInviteMember?: (formData: FormData) => Promise<{ error?: string }>;
  onRevokeInvitation?: (invitationId: string) => Promise<{ error?: string }>;
  onUpdateRole?: (
    householdId: string,
    memberUserId: string,
    role: MemberRole
  ) => Promise<{ error?: string }>;
  onRemoveMember?: (
    householdId: string,
    memberUserId: string
  ) => Promise<{ error?: string }>;
}

export function FamilyPanel({
  householdId,
  members,
  invitations,
  currentUserRole,
  currentUserId,
  isAuthenticated,
  onInviteMember,
  onRevokeInvitation,
  onUpdateRole,
  onRemoveMember,
}: FamilyPanelProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const canManage =
    isAuthenticated &&
    (currentUserRole === "owner" || currentUserRole === "admin");

  const handleInviteSubmit = (formData: FormData) => {
    if (!onInviteMember) return;
    setFormError(null);
    startTransition(async () => {
      const result = await onInviteMember(formData);
      if (result?.error) {
        setFormError(result.error);
      } else {
        formRef.current?.reset();
      }
    });
  };

  const handleCopyLink = async (invite: InvitationItem) => {
    const url = `${window.location.origin}/invite/${invite.token}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(invite.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Members Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Household Members</CardTitle>
          <CardDescription>
            Manage member roles and access permissions (enforced by database RLS)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {members.map((member) => {
            const isSelf = member.id === currentUserId;
            const isOwner = member.role === "owner";

            return (
              <div
                key={member.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3"
              >
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback
                      className={cn("text-xs font-semibold", member.avatarColor)}
                    >
                      {member.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{member.name}</p>
                      {isSelf && (
                        <Badge variant="secondary" className="text-[10px]">
                          You
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {member.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {canManage && !isOwner && !isSelf && onUpdateRole ? (
                    <select
                      value={member.role}
                      aria-label={`Role for ${member.name}`}
                      onChange={(e) =>
                        onUpdateRole(
                          householdId,
                          member.id,
                          e.target.value as MemberRole
                        )
                      }
                      className="h-8 rounded-md border border-input bg-background px-2 text-xs capitalize"
                    >
                      <option value="admin">Admin</option>
                      <option value="member">Member</option>
                    </select>
                  ) : (
                    <Badge variant="outline" className="capitalize text-xs">
                      {member.role}
                    </Badge>
                  )}

                  {canManage && !isOwner && !isSelf && onRemoveMember && (
                    <button
                      type="button"
                      title={`Remove ${member.name}`}
                      aria-label={`Remove ${member.name}`}
                      onClick={() => onRemoveMember(householdId, member.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <UserMinus className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Invitations Card */}
      {canManage && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Invite Family Members</CardTitle>
            <CardDescription>
              Generate a secure invite link to share with family or roommates
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              ref={formRef}
              action={handleInviteSubmit}
              className="flex flex-col gap-2 rounded-lg border border-border bg-muted/30 p-3 sm:flex-row"
            >
              <input type="hidden" name="householdId" value={householdId} />
              <Input
                name="email"
                type="email"
                placeholder="member@example.com"
                required
                className="flex-1 bg-background"
              />
              <select
                name="role"
                defaultValue="member"
                aria-label="Invited member role"
                className="h-9 rounded-md border border-input bg-background px-2.5 text-sm"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
              <Button
                type="submit"
                size="sm"
                disabled={isPending}
                className="h-9"
              >
                <MailPlus className="mr-1.5 h-4 w-4" />
                {isPending ? "Creating..." : "Create Invite"}
              </Button>
            </form>

            {formError && (
              <p className="text-xs text-destructive">{formError}</p>
            )}

            {invitations.length === 0 ? (
              <p className="py-3 text-center text-sm text-muted-foreground">
                No pending invitations.
              </p>
            ) : (
              <div className="space-y-2">
                {invitations.map((invite) => (
                  <div
                    key={invite.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{invite.email}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        Role: {invite.role} &bull; Sent {invite.createdAtLabel}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopyLink(invite)}
                        className="h-8 text-xs"
                      >
                        {copiedId === invite.id ? (
                          <>
                            <Check className="mr-1 h-3.5 w-3.5 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="mr-1 h-3.5 w-3.5" />
                            Copy Link
                          </>
                        )}
                      </Button>
                      {onRevokeInvitation && (
                        <button
                          type="button"
                          aria-label={`Revoke invitation for ${invite.email}`}
                          onClick={() => onRevokeInvitation(invite.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
