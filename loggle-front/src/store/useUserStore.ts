// src/store/userUserStore.ts
import { create } from 'zustand';
import { dummyUser } from '@/data/dummyUser';

//실제 로그인된 사용자의 정보를 담는 타입 정의
interface UserInfo {
  nickname: string;
  email: string;
  profile: string | null;
}

//스토어 타입 정의
interface UserStore {
  userInfo: UserInfo | null;
  setUserInfo: (user: UserInfo) => void;
  clearUserInfo: () => void;
}

<<<<<<<< HEAD:loggle-front/src/store/useUserStore.ts
//스토어 구현
const useUserStore = create<UserStore>((set) => ({
========







const useUserAuthStore = create<UserAuthStore>((set) => ({
>>>>>>>> b12550610f9690d3c960c914100f5ca50d6c2d70:loggle-front/src/store/userAuthStore.ts
  userInfo: dummyUser,
  setUserInfo: (user) => set({ userInfo: user }),
  clearUserInfo: () => set({ userInfo: null }),
}));

export default useUserStore;
