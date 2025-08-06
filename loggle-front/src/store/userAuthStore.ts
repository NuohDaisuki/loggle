// src/store/userAuthStore.ts
import { create } from 'zustand';
import { dummyUser } from '@/data/dummyUser';

interface UserInfo {
  userId: number;
  nickname: string;
  email: string;
  profile: string | null;
  accessToken: string;
}

interface UserAuthStore {
  userInfo: UserInfo | null;
  setUserInfo: (user: UserInfo) => void;
  clearUserInfo: () => void;
}








const useUserAuthStore = create<UserAuthStore>((set) => ({
  userInfo: dummyUser,
  setUserInfo: (user) => set({ userInfo: user }),
  clearUserInfo: () => set({ userInfo: null }),
}));

export default useUserAuthStore;
