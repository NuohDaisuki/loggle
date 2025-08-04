import axios from 'axios';
import type { Provider } from 'react';
import { create } from 'zustand';

type AuthStoreType = {
  accessToken: string | null;
  provider: Provider | null;
  setAccessToken: (token: string, provider: Provider) => void;
  clearAccessToken: () => void;
  refreshToken: () => Promise<string | null>;
};

const useAuthStore = create<AuthStoreType>()((set) => ({
  accessToken: null,
  provider: null,
  setAccessToken: (token: string, provider: Provider) =>
    set({ accessToken: token, provider }),
  clearAccessToken: () => set({ accessToken: null, provider: null }),
  refreshToken: async () => {
    try {
      const response = await axios.post('/api/auth/refresh');
      const newToken = response.data.access_token;
      set({ accessToken: newToken });
      return newToken;
    } catch (error) {
      set({ accessToken: null, provider: null });
      return null;
    }
  },
}));
