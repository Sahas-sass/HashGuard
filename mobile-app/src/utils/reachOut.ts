// Opening the phone's own apps to reach someone. Nothing is sent by
// HashGuard: each function opens a draft or the dialer, and the person
// decides whether to send or call.
import * as SMS from 'expo-sms';
import { Linking, Platform } from 'react-native';

import { whatsappDigits } from './phone';
import { allowLeaving } from '@/services/lockGuard';

export async function callNumber(number: string): Promise<boolean> {
  const url = `tel:${number.replace(/[^\d+]/g, '')}`;
  try {
    allowLeaving();
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}

/** Opens the SMS app with a draft. Returns false if SMS is not available. */
export async function openSms(text: string, phone?: string | null): Promise<boolean> {
  if (Platform.OS === 'web' || !(await SMS.isAvailableAsync())) return false;
  allowLeaving();
  await SMS.sendSMSAsync(phone ? [phone] : [], text);
  return true;
}

/** Opens WhatsApp with a draft, to a person or letting them pick one. */
export async function openWhatsApp(text: string, phone?: string | null): Promise<boolean> {
  const base = phone ? `https://wa.me/${whatsappDigits(phone)}` : 'https://wa.me/';
  try {
    allowLeaving();
    await Linking.openURL(`${base}?text=${encodeURIComponent(text)}`);
    return true;
  } catch {
    return false;
  }
}

export async function openEmail(address: string, subject?: string): Promise<boolean> {
  try {
    allowLeaving();
    await Linking.openURL(`mailto:${address}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`);
    return true;
  } catch {
    return false;
  }
}

export async function openLink(url: string): Promise<boolean> {
  try {
    allowLeaving();
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}
