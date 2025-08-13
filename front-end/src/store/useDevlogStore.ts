// src/store/useDevlogStore.ts
import { create } from 'zustand';

import type { DevlogsGetItem } from '@/types/devlog';

interface DevlogStore {
devlogs: DevlogsGetItem[];
  setDevlogs: (devlogs: DevlogsGetItem[]) => void;
}

const useDevlogStore = create<DevlogStore>((set) => ({
  devlogs: [],
  setDevlogs: (devlogs) => set({ devlogs }),
}));

export default useDevlogStore;
