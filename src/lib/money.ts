/** Totals read 2 places; a unit price with more decimals (up to 4, e.g. KES 0.2213 a gram) shows them. */
export function formatCents(cents: number, currency: string): string {
  const value = Math.round(cents * 100) / 10_000;
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
  }
}
