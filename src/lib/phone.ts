/** Returns the number in international format, or null if it isn't valid. */
export function normalisePhone(value: string): string | null {
  const text = value.trim();
  if (!/^\+?[\d\s()-]+$/.test(text)) return null;
  let digits = text.replace(/\D/g, "");

  // Another country.
  if (text.startsWith("+") && !digits.startsWith("234")) {
    return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
  }

  // Nigeria: accepts 0803…, 803…, 234803… and +234803…
  if (digits.startsWith("234")) digits = digits.slice(3);
  digits = digits.replace(/^0/, "");
  return /^[789][01]\d{8}$/.test(digits) ? `+234${digits}` : null;
}
