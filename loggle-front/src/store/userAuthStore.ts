// src/store/userAuthStore.ts
import { create } from 'zustand';

interface UserInfo {
  userId: string;
  nickname: string;
  email: string;
  profileImg?: string;
}

interface UserAuthStore {
  userInfo: UserInfo | null;
  setUserInfo: (user: UserInfo) => void;
  clearUserInfo: () => void;
}

const useUserAuthStore = create<UserAuthStore>((set) => ({
  userInfo: null,
  setUserInfo: (user) => set({ userInfo: user }),
  clearUserInfo: () => set({ userInfo: null }),
}));

export default useUserAuthStore;
