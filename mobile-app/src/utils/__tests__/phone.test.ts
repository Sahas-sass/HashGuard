/// <reference types="jest" />
import { formatPhone, normalizePhone, whatsappDigits } from '../phone';

describe('phone numbers', () => {
  it('turns Sri Lankan local numbers into international form', () => {
    expect(normalizePhone('077 123 4567')).toBe('+94771234567');
    expect(normalizePhone('0771234567')).toBe('+94771234567');
    expect(normalizePhone('071-234-5678')).toBe('+94712345678');
  });

  it('keeps international numbers', () => {
    expect(normalizePhone('+94 77 123 4567')).toBe('+94771234567');
    expect(normalizePhone('0094771234567')).toBe('+94771234567');
    expect(normalizePhone('+44 20 7946 0958')).toBe('+442079460958');
  });

  it('rejects things that are not phone numbers', () => {
    expect(normalizePhone('')).toBeNull();
    expect(normalizePhone('call me')).toBeNull();
    expect(normalizePhone('12')).toBeNull();
  });

  it('formats for display and WhatsApp', () => {
    expect(formatPhone('+94771234567')).toBe('+94 77 123 4567');
    expect(whatsappDigits('+94771234567')).toBe('94771234567');
  });
});
