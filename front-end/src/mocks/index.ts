// src/mocks/index.ts
import devlogsHandler from '@/mocks/handler/devlogsHandler';
import authHandler from '@/mocks/handler/authHandler';
// import createHandler from './handler/createHandler';
import projectHandler from './handler/projectHandler';

// export const handlers = [...devlogsHandler, ...authHandler, ...createHandler, ...projectHandler];
export const handlers = [...devlogsHandler, ...authHandler, ...projectHandler];
