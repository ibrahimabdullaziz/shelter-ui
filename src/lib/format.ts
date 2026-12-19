/** "$120", or "120 XYZ" when the currency code isn't one Intl knows. */
export function formatPrice(
  amount: number | string,
  currencyCode?: string,
  { cents = false }: { cents?: boolean } = {},
): string {
  const value = typeof amount === "string" ? Number(amount) : amount;
  const fractionDigits = cents ? 2 : Number.isInteger(value) ? 0 : 2;

  if (currencyCode) {
    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currencyCode,
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits,
      }).format(value);
    } catch {
      // Unknown ISO code: fall through to a plain number with the code after it.
    }
  }

  const plain = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: fractionDigits,
  }).format(value);
  return currencyCode ? `${plain} ${currencyCode}` : plain;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** 42 → "0:42", 75 → "1:15". */
export function formatCountdown(totalSeconds: number): string {
  const seconds = Math.max(0, Math.ceil(totalSeconds));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
