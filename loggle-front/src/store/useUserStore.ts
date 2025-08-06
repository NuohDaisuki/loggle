// src/store/userUserStore.ts
import { create } from 'zustand';
import { dummyUser } from '@/data/dummyUser';

//실제 로그인된 사용자의 정보를 담는 타입 정의
interface UserInfo {
  nickname: string;
  email: string;
  profileImg?: string; //? 붙으면 optional
}

//스토어 타입 정의
interface UserStore {
  userInfo: UserInfo | null;
  setUserInfo: (user: UserInfo) => void;
  clearUserInfo: () => void;
}

//스토어 구현
const useUserStore = create<UserStore>((set) => ({
  userInfo: dummyUser,
  setUserInfo: (user) => set({ userInfo: user }),
  clearUserInfo: () => set({ userInfo: null }),
}));

export default useUserStore;
