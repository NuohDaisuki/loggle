// stores/useUserStore.ts
import { create } from 'zustand';

type User = {
  id: number;
  name: string;
  email: string;
};

interface UserStore {
  user: User | null;
  loading: boolean;
  setUser: (user: User) => void;
  clearUser: () => void;
  setLoading: (flag: boolean) => void;
}

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
  setLoading: (flag) => set({ loading: flag }),
}));
