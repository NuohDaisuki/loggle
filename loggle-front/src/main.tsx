import './styles/global.css';
import './styles/tailwind.css';

//서버 상태 관리 위한 툴이라는데 필요하면 사용
// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

// import { StrictMode } from 'react'  //개발 편의성 목적으로 비활성화
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async'; //컴포넌트 내에서 head 태그를 수정할 수 있도록 함 (SEO)

import App from './App.tsx';
import { USE_MSW } from './env';

async function enableMocksIfNeeded() {
  if (USE_MSW) {
    const { worker } = await import('./mocks/browser');
    await worker.start();
  }
}

enableMocksIfNeeded().then(() => {
  createRoot(document.getElementById('root')!).render(
    <HelmetProvider>
      <App />
    </HelmetProvider>
  );
});
