// authStore.ts
//회원가입 직전까지만 쓰는 임시 저장소
import { create } from 'zustand';

interface AuthState {
  email: string;
  provider: string;
  providerId: string;
}

interface AuthStore {
  auth: AuthState | null;
  setAuth: (auth: AuthState) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  auth: null,
  setAuth: (auth) => set({ auth }),
  clearAuth: () => set({ auth: null }),
}));
