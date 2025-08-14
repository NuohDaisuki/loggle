// src/mocks/index.ts
// import devlogsHandler from '@/mocks/handler/devlogsHandler';
import authHandler from '@/mocks/handler/authHandler';
// import projectHandler from './handler/projectHandler';
import retroHandler from './handler/retroHandler';
// import { retroProjectsHandler } from './handler/retroProjectsHandler';
// import userHandler from './handler/userHandler';

export const handlers = [
  // ...devlogsHandler,
  ...authHandler,
  // ...projectHandler,
  ...retroHandler,
  // ...retroProjectsHandler,
  // ...userHandler,

];
