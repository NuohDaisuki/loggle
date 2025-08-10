// src/setupTests.ts
import { expect, beforeAll, afterEach, afterAll } from 'vitest';
import { cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';
import { server } from './src/mocks/server';
import '@testing-library/jest-dom/vitest';

expect.extend(matchers);

// MSW 서버 설정
beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});
afterEach(() => {
  cleanup();
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});
