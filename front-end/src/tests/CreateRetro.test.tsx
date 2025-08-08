// CreateRetro.test.tsx 완전 수정판
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import CreateRetro from '@/pages/CreateRetro';
import { server } from '@/mocks/server';

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const CreateRetroWithProviders = () => (
  <HelmetProvider>
    <BrowserRouter>
      <CreateRetro />
    </BrowserRouter>
  </HelmetProvider>
);

describe('CreateRetro 컴포넌트', () => {
  it('컴포넌트가 정상적으로 렌더링된다', () => {
    render(<CreateRetroWithProviders />);
    expect(screen.getByText('회고 작성하기')).toBeInTheDocument();
  });

  it('개발일지 목록을 정상적으로 불러온다', async () => {
    render(<CreateRetroWithProviders />);

    // 모든 요소를 가져와서 첫 번째(버튼) 선택
    const selectButtons = screen.getAllByText('개발일지 선택');
    fireEvent.click(selectButtons[0]); // 첫 번째 요소

    await waitFor(() => {
      expect(
        screen.getByText('회고에 포함할 개발일지를 선택하세요')
      ).toBeInTheDocument();
    });
  });
});
