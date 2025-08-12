// src/store/useDevlogStore.ts
import { create } from 'zustand';

import type { devlogCommitGetItem, DevlogDetailGetItem, DevlogsGetItem } from '@/types/devlog';

interface DevlogStore {
devlogs: DevlogsGetItem[];
  setDevlogs: (devlogs: DevlogsGetItem[]) => void;
  devlogDetail: DevlogDetailGetItem;
  setDevlogDetail: (devlogDetail: DevlogDetailGetItem) => void;
  commitList: devlogCommitGetItem[];
  setCommitList: (commitList: devlogCommitGetItem[]) => void;
  selectedCommitHashes: string[];
  setSelectedCommitHashes: (selectedCommitHashes: string[]) => void;
}

const useDevlogStore = create<DevlogStore>((set) => ({
  devlogs: [],
  setDevlogs: (devlogs) => set({ devlogs }),
  devlogDetail: {
    devlogProjectId: 0,
    devlogId: 0,
    devlogProjectTitle: '',
    title: '',
    tags: [],
    content: '',
    isFavorite: false,
    createdAt: '',
    updatedAt: '',
  },
  setDevlogDetail: (devlogDetail) => set({ devlogDetail }),
  commitList: [],
  setCommitList: (commitList) => set({ commitList }),
  selectedCommitHashes: [],
  setSelectedCommitHashes: (selectedCommitHashes) => set({ selectedCommitHashes }),
}));

export default useDevlogStore;
