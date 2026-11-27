// Phone numbers for trusted contacts. Sri Lankan local numbers
// (e.g. 077 123 4567) are turned into international form (+94771234567)
// so SMS, calls and WhatsApp links all work.

/** Returns E.164 (+94771234567) or null if it does not look like a phone number. */
export function normalizePhone(input: string, countryCode = '94'): string | null {
  const raw = input.trim();
  if (!raw) return null;
  if (!/^[+\d\s().-]+$/.test(raw)) return null;
  let digits = raw.replace(/\D/g, '');
  if (raw.startsWith('+')) {
    // already international
  } else if (digits.startsWith('00')) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0')) {
    digits = countryCode + digits.slice(1);
  } else if (!digits.startsWith(countryCode)) {
    digits = countryCode + digits;
  }
  if (digits.length < 8 || digits.length > 15) return null;
  return `+${digits}`;
}

/** Digits only, as WhatsApp links expect (no plus sign). */
export function whatsappDigits(e164: string): string {
  return e164.replace(/\D/g, '');
}

/** Groups a Sri Lankan number for display: +94 77 123 4567. */
export function formatPhone(e164: string): string {
  const m = /^\+94(\d{2})(\d{3})(\d{4})$/.exec(e164);
  return m ? `+94 ${m[1]} ${m[2]} ${m[3]}` : e164;
}
