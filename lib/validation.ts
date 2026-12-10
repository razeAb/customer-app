// lib/validation.ts

/** Israeli mobile number: 05X-XXXXXXX, or +972 5X-XXXXXXX. Spaces and dashes are ignored. */
export function isValidIsraeliMobile(raw: string): boolean {
  const digits = raw.replace(/[\s\-()]/g, "");
  return /^05\d{8}$/.test(digits) || /^\+9725\d{8}$/.test(digits);
}
