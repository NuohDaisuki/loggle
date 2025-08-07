import './styles/global.css';
import './styles/tailwind.css';

import React from 'react';
import ReactDOM from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';

import App from './App.tsx';

//배포할 때 코드를 건드릴 필요가 없도록 작성함
// MSW 설정 함수
async function setupMockingIfNeeded() {
  const shouldUseMSW =
    import.meta.env.VITE_USE_MSW === 'true' && import.meta.env.DEV;

  if (!shouldUseMSW) {
    console.log('[Environment] Production mode - MSW disabled');
    return;
  }

  try {
    const { worker } = await import('./mocks/browser');
    await worker.start({
      onUnhandledRequest: 'warn',
    });

    console.log('[MSW] Development mocking enabled');
    console.log('[MSW] API calls will be intercepted by mock handlers');
  } catch (error) {
    console.error('[MSW] Failed to start mocking:', error);
    console.log('[MSW] Continuing without mocking...');
  }
}

// 앱 초기화 및 렌더링
async function initializeApp() {
  // MSW 설정 (개발 환경에서만)
  await setupMockingIfNeeded();

  // React 앱 렌더링 (한 번만)
  const root = ReactDOM.createRoot(document.getElementById('root')!);

  root.render(
    <React.StrictMode>
      <HelmetProvider>
        {/* BrowserRouter 제거 - App.tsx에서 처리 */}
        <App />
      </HelmetProvider>
    </React.StrictMode>
  );
}

// 앱 시작
initializeApp().catch(console.error);
