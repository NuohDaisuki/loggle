// src/mocks/browser.ts
import { setupWorker } from 'msw/browser';
import { handlers } from './index';
//import { handlers } from './handlers'; 은지꼬

export const worker = setupWorker(...handlers);
