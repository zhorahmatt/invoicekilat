export type Currency = "IDR" | "USD" | "EUR";

// Ported verbatim from the .dc DCLogic fmt()
const MAP: Record<string, [string, number]> = {
  IDR: ["id-ID", 0],
  USD: ["en-US", 2],
  EUR: ["de-DE", 2],
};

export function fmt(amount: number, currency: string): string {
  const m = MAP[currency] || ["en-US", 2];
  return new Intl.NumberFormat(m[0], {
    style: "currency",
    currency,
    minimumFractionDigits: m[1],
    maximumFractionDigits: m[1],
  }).format(amount);
}
