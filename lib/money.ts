// lib/money.ts
/** Formats an amount in agorot as shekels, e.g. 5400 -> "₪54", 5450 -> "₪54.50". */
export function formatPrice(agorot: number): string {
  const shekels = agorot / 100;
  return `₪${Number.isInteger(shekels) ? shekels : shekels.toFixed(2)}`;
}
