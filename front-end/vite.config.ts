import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import removeConsole from "vite-plugin-remove-console"; //빌드 시 적용되도록 설계된 플러그인

export default defineConfig({
  plugins: [react(), tailwindcss(),
    removeConsole({
      includes: ['log', 'warn', 'error', 'info', 'debug'], // 제거할 console 메서드 지정
    })
  ],
  resolve: {
    alias: [{ find: '@', replacement: '/src' }], // '@'를 '/src' 폴더로 대체
  },
});
