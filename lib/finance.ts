export interface SplitAllocation {
  userId: string;
  amountCents: number;
}

/**
 * Splits an integer minor-unit amount equally across members.
 * Any remainder cents are distributed 1 cent at a time to the first N members
 * so the sum of splits ALWAYS equals totalCents exactly.
 */
export function calculateEqualSplit(
  totalCents: number,
  memberIds: string[]
): SplitAllocation[] {
  if (memberIds.length === 0 || totalCents <= 0) return [];

  const baseShare = Math.floor(totalCents / memberIds.length);
  const remainder = totalCents % memberIds.length;

  return memberIds.map((userId, index) => ({
    userId,
    amountCents: baseShare + (index < remainder ? 1 : 0),
  }));
}
