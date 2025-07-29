import './styles/global.css';
import './styles/tailwind.css';

//서버 상태 관리 위한 툴이라는데 필요하면 사용(duty참고)
// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

// import { StrictMode } from 'react'  //개발 편의성 목적으로 비활성화
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';

import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  // <StrictMode>
  <HelmetProvider>
    <App />
  </HelmetProvider>
  // </StrictMode>,
);
