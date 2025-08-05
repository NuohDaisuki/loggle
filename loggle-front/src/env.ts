export const USE_MSW = import.meta.env.VITE_USE_MSW === 'false'; //msw 사용하는 개발환경이라면 true, 실제 백엔드와 연동하려면 false
export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';
