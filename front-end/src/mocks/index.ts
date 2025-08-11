// src/mocks/index.ts
import devlogsHandler from '@/mocks/handler/devlogsHandler';
import authHandler from '@/mocks/handler/authHandler';
// import createHandler from './handler/createHandler';
import projectHandler from './handler/projectHandler';
import retroHandler from './handler/retroHandler';
import { retroProjectsHandler } from './handler/retroProjectsHandler';

export const handlers = [
  ...devlogsHandler,
  ...authHandler,
  ...projectHandler,
  ...retroHandler,
  ...retroProjectsHandler,
];
