// const initMockAPI = async (): Promise<void> => {
//   const { worker } = await import('@/mocks/browser');
//   worker.start();
// };

// export default initMockAPI;

// src/mocks/index.ts
import devlogsHandler from '@/mocks/handler/devlogsHandler';

export const handlers = [...devlogsHandler];
