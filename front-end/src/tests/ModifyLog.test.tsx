// src/tests/ModifyLog.test.tsx
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import ModifyLog from '@/pages/DevlogModify';
import { renderWithProviders } from '@/tests/testUtils';

// react-router-dom 모킹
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

describe('ModifyLog', () => {
  beforeEach(() => {
    mockUseParams.mockReturnValue({ devlogId: '1' });
    mockNavigate.mockClear();
  });

  it('기존 개발일지 데이터를 폼에 로드한다', async () => {
    renderWithProviders(<ModifyLog />);

    await waitFor(
      () => {
        expect(
          screen.getByDisplayValue('API 테스트 지원 - RestAssured 적용')
        ).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    expect(screen.getByDisplayValue('REST')).toBeInTheDocument();
    expect(screen.getByDisplayValue('TEST')).toBeInTheDocument();
    expect(screen.getByDisplayValue('ATDD')).toBeInTheDocument();
  });

  it('제목을 수정할 수 있다', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ModifyLog />);

    await waitFor(
      () => {
        expect(
          screen.getByDisplayValue('API 테스트 지원 - RestAssured 적용')
        ).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    const titleInput = screen.getByLabelText('제목');
    await user.clear(titleInput);
    await user.type(titleInput, '새로운 제목');

    expect(screen.getByDisplayValue('새로운 제목')).toBeInTheDocument();
  });

  it('내용을 수정할 수 있다', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ModifyLog />);

    // 마크다운 입력 요소를 더 확실하게 찾기
    const contentTextarea = await screen.findByPlaceholderText(
      '개발일지 내용을 마크다운으로 작성하세요'
    );

    await user.clear(contentTextarea);
    await user.type(contentTextarea, '# 새로운 내용\n수정된 내용입니다.');

    // getByDisplayValue 대신 toHaveValue 사용
    expect(contentTextarea).toHaveValue('# 새로운 내용\n수정된 내용입니다.');
  });

  it('수정 완료 버튼을 클릭하면 저장하고 상세페이지로 이동한다', async () => {
    const user = userEvent.setup();

    vi.stubGlobal('alert', vi.fn());

    renderWithProviders(<ModifyLog />);

    await waitFor(
      () => {
        expect(
          screen.getByDisplayValue('API 테스트 지원 - RestAssured 적용')
        ).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    const submitButton = screen.getByRole('button', { name: '수정 완료' });
    await user.click(submitButton);

    // 실제 호출되는 경로에 맞게 테스트 수정
    await waitFor(
      () => {
        expect(mockNavigate).toHaveBeenCalledWith('/DetailLog/1');
      },
      { timeout: 5000 }
    );
  });

  it('제목이나 내용이 비어있으면 수정 완료 버튼이 비활성화된다', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ModifyLog />);

    await waitFor(
      () => {
        expect(
          screen.getByDisplayValue('API 테스트 지원 - RestAssured 적용')
        ).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    const titleInput = screen.getByLabelText('제목');
    await user.clear(titleInput);

    const submitButton = screen.getByRole('button', { name: '수정 완료' });
    expect(submitButton).toBeDisabled();
  });
});
