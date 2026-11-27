// The app's language, read synchronously at startup so that every style
// (fonts, line heights) is built for it. Changing language saves the choice
// and reloads the app, which rebuilds all styles with the right fonts.
import * as SecureStore from 'expo-secure-store';
import { reloadAppAsync } from 'expo';
import { Platform } from 'react-native';

export type Language = 'en' | 'si' | 'ta';

const KEY = 'hg.language.v1';
/** Where onboarding should resume after a language reload. */
const RESUME_KEY = 'hg.language.resume.v1';
const isLanguage = (v: unknown): v is Language => v === 'en' || v === 'si' || v === 'ta';

function readSaved(): Language {
  try {
    const v = Platform.OS === 'web' ? globalThis.localStorage?.getItem(KEY) : SecureStore.getItem(KEY);
    return isLanguage(v) ? v : 'en';
  } catch {
    return 'en';
  }
}

/** Language for this app session. Fixed until the next reload. */
export const appLanguage: Language = readSaved();

function takeResume(): string | null {
  try {
    const v = Platform.OS === 'web' ? globalThis.localStorage?.getItem(RESUME_KEY) : SecureStore.getItem(RESUME_KEY);
    if (Platform.OS === 'web') globalThis.localStorage?.removeItem(RESUME_KEY);
    else if (v) void SecureStore.deleteItemAsync(RESUME_KEY);
    return v ?? null;
  } catch {
    return null;
  }
}

/** Screen to resume onboarding at after a language reload (read once). */
export const resumeRoute: string | null = takeResume();

/** Saves the language. Call `applyLanguage()` afterwards to switch. */
export async function saveLanguage(lang: Language, resume?: string): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(KEY, lang);
    if (resume) globalThis.localStorage?.setItem(RESUME_KEY, resume);
  } else {
    await SecureStore.setItemAsync(KEY, lang);
    if (resume) await SecureStore.setItemAsync(RESUME_KEY, resume);
  }
}

/** Reloads the app so the new language and its fonts apply everywhere. */
export async function applyLanguage(): Promise<void> {
  if (Platform.OS === 'web') globalThis.location?.assign('/');
  else await reloadAppAsync('Language changed');
}

export const languageNames: Record<Language, { native: string; english: string }> = {
  en: { native: 'English', english: 'English' },
  si: { native: 'සිංහල', english: 'Sinhala' },
  ta: { native: 'தமிழ்', english: 'Tamil' },
};
