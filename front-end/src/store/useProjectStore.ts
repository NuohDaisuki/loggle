// src/store/useProjectStore.ts
import { create } from 'zustand';

import type { ProjectItem } from '@/types/project';

interface ProjectStore {
  projects: ProjectItem[];
  setProjects: (projects: ProjectItem[]) => void;
}

const useProjectStore = create<ProjectStore>((set) => ({
  projects: [],
  setProjects: (projects) => set({ projects }),
}));

export default useProjectStore;