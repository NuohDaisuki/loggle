// src/tests/DetailLog.test.tsx
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import DetailLog from '@/pages/DevlogDetail';
import { renderWithProviders } from '@/tests/testUtils';

// react-router-dom 모킹 수정
const mockNavigate = vi.fn();
const mockUseParams = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: () => mockUseParams(),
    useNavigate: () => mockNavigate,
  };
});

// 컴포넌트 모킹
vi.mock('@/components/organisms/WSidebar', () => ({
  default: () => <div data-testid='sidebar'>Sidebar</div>,
}));

vi.mock('@/components/organisms/MSidebar', () => ({
  default: ({ isOpen }: { isOpen: boolean }) =>
    isOpen ? <div data-testid='mobile-sidebar'>Mobile Sidebar</div> : null,
}));

describe('DetailLog', () => {
  beforeEach(() => {
    mockUseParams.mockReturnValue({ devlogId: '1' });
    mockNavigate.mockClear();
  });

  it('로딩 상태를 보여준다', () => {
    renderWithProviders(<DetailLog />);
    expect(screen.getByText('개발일지를 불러오는 중...')).toBeInTheDocument();
  });

  it('개발일지 데이터를 성공적으로 로드하고 표시한다', async () => {
    renderWithProviders(<DetailLog />);

    // 더 긴 타임아웃으로 MSW 응답 대기
    await waitFor(
      () => {
        expect(screen.getByText('Project 1')).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    expect(
      screen.getByText('API 테스트 지원 - RestAssured 적용')
    ).toBeInTheDocument();
  });

  it('수정 버튼을 클릭하면 수정 페이지로 이동한다', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DetailLog />);

    await waitFor(
      () => {
        expect(
          screen.getByText('API 테스트 지원 - RestAssured 적용')
        ).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    const editButton = screen.getByRole('button', { name: '수정' });
    await user.click(editButton);

    expect(mockNavigate).toHaveBeenCalledWith('/ModifyLog/1');
  });

  it('삭제 버튼을 클릭하면 확인 후 삭제한다', async () => {
    const user = userEvent.setup();

    // window.confirm 모킹
    vi.stubGlobal(
      'confirm',
      vi.fn(() => true)
    );

    renderWithProviders(<DetailLog />);

    await waitFor(
      () => {
        expect(
          screen.getByText('API 테스트 지원 - RestAssured 적용')
        ).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    const deleteButton = screen.getByRole('button', { name: '삭제' });
    await user.click(deleteButton);

    expect(window.confirm).toHaveBeenCalledWith(
      '개발일지를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.'
    );
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });
});
