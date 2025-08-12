import './styles/global.css';
import './styles/tailwind.css';

// import React from 'react';
import ReactDOM from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';

import App from './App.tsx';

// MSW 설정 함수 (하나로 통합)
// async function setupMockingIfNeeded() {
//   // 개발 모드에서만 MSW 활성화(자동 환경 감지)
//   if (!import.meta.env.DEV) {
//     return;
//   }

//   try {
//     // MSW 브라우저 워커 시작(에러 처리)
//     const { worker } = await import('./mocks/browser.ts');
//     await worker.start({
//       onUnhandledRequest: 'warn', // 처리되지 않은 요청에 대해 경고
//     });
//     console.log('[MSW] Mocking enabled for development');
//   } catch (error) {
//     console.error('[MSW] Failed to start mocking:', error);
//   }
// }

// 앱 초기화 및 렌더링
async function initializeApp() {
  // MSW 설정 (개발 환경에서만)
  // await setupMockingIfNeeded();

  // React 앱 렌더링 (한 번만)
  const root = ReactDOM.createRoot(document.getElementById('root')!);

  root.render(
    // <React.StrictMode>
      <HelmetProvider>
        {/* BrowserRouter 제거 - App.tsx에서 처리 */}
        <App />
      </HelmetProvider>
    // </React.StrictMode>
  );
}

// 앱 시작
initializeApp().catch(console.error);
