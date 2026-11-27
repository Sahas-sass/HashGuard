// Private on-device profile: just an optional nickname used in greetings.
// Kept in secure storage; never sent anywhere.
import { create } from 'zustand';

import { getJSON, removeItem, setJSON } from '@/services/secureStorage';

const KEY = 'hg.profile.v1';
export const MAX_NICKNAME = 30;

type Profile = { nickname: string };

type ProfileState = Profile & {
  load: () => Promise<void>;
  setNickname: (name: string) => Promise<void>;
  clear: () => Promise<void>;
};

export const useProfileStore = create<ProfileState>()((set) => ({
  nickname: '',
  load: async () => {
    const saved = await getJSON<Profile>(KEY);
    set({ nickname: saved?.nickname ?? '' });
  },
  setNickname: async (name) => {
    const nickname = name.trim().slice(0, MAX_NICKNAME);
    set({ nickname });
    await setJSON(KEY, { nickname } satisfies Profile);
  },
  clear: async () => {
    set({ nickname: '' });
    await removeItem(KEY);
  },
}));
