// src/store/useStampStore.ts
import { create } from 'zustand';

import type { UserStampItem } from '@/types/user';

interface StampStore {
  stamps: UserStampItem[];
  setStamps: (stamps: UserStampItem[]) => void;
}

const useStampStore = create<StampStore>((set) => ({
  stamps: [],
  setStamps: (stamps) => set({ stamps }),
}));

export default useStampStore;