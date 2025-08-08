// src/mocks/index.ts
import devlogsHandler from '@/mocks/handler/devlogsHandler';
import authHandler from '@/mocks/handler/authHandler';
import projectHandler from './handler/projectHandler';
import userHandler from './handler/userHandler';

export const handlers = [...devlogsHandler, ...authHandler, ...projectHandler, ...userHandler];
