// src/store/useUserStore.ts
import { create } from 'zustand';
// import { dummyUser } from '@/data/dummyUser';

//실제 로그인된 사용자의 정보를 담는 타입 정의
interface UserInfo {
  nickname: string;
  email: string;
  profile: string | null;
}

//스토어 타입 정의
interface UserStore {
  userInfo: UserInfo | null;
  setUserInfo: (user: UserInfo | null) => void;
  clearUserInfo: () => void;
}

//스토어 구현
const useUserStore = create<UserStore>((set) => ({
  userInfo: null,
  setUserInfo: (user) => set({ userInfo: user }),
  clearUserInfo: () => set({ userInfo: null }),
}));

export default useUserStore;
