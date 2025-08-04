// src/store/userAuthStore.ts
import { create } from 'zustand';

//실제 로그인된 사용자의 정보를 담는 타입 정의
interface UserInfo {
  userId: number;
  nickname: string;
  email: string;
  profileImg?: string; //? 붙으면 optional
}

//스토어 타입 정의
interface UserAuthStore {
  userInfo: UserInfo | null;
  setUserInfo: (user: UserInfo) => void;
  clearUserInfo: () => void;
}

//스토어 구현
const useUserAuthStore = create<UserAuthStore>((set) => ({
  userInfo: null,
  setUserInfo: (user) => set({ userInfo: user }),
  clearUserInfo: () => set({ userInfo: null }),
}));

export default useUserAuthStore;
