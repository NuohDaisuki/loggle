// src/mocks/index.ts
import devlogsHandler from '@/mocks/handler/devlogsHandler';
import authHandler from '@/mocks/handler/authHandler';

export const handlers = [...devlogsHandler, ...authHandler];
