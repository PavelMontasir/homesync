/**
 * Formats an integer minor-unit amount (e.g., 124050 cents) into a localized
 * currency string using the household's configured currency and locale.
 */
export function formatCurrency(
  amountCents: number,
  currency = "USD",
  locale = "en-US"
): string {
  const majorAmount = amountCents / 100;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: majorAmount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(majorAmount);
}
