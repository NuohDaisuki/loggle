// src/tests/CreateLog.test.tsx
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderWithProviders } from '@/tests/testUtils';
import CreateLog from '@/pages/CreateLog';

// react-router-dom 모킹
const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('CreateLog', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('폼 요소들이 올바르게 렌더링된다', () => {
    renderWithProviders(<CreateLog />);

    expect(screen.getByLabelText('제목')).toBeInTheDocument();
    // 라벨 텍스트로 검색 (라벨-컨트롤 연결 없이)
    expect(screen.getByText('태그 (최대 3개)')).toBeInTheDocument();
    expect(screen.getByLabelText('내용')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '🤖 질문 생성하기' })
    ).toBeInTheDocument();
  });

  it('제목과 내용을 입력할 수 있다', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CreateLog />);

    const titleInput = screen.getByLabelText('제목');
    const contentTextarea =
      screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/);

    await user.type(titleInput, '새 개발일지');
    await user.type(contentTextarea, '# 오늘 배운 것\n- React Testing');

    // getByDisplayValue 대신 toHaveValue 사용
    expect(titleInput).toHaveValue('새 개발일지');
    expect(contentTextarea).toHaveValue('# 오늘 배운 것\n- React Testing');
  });

  it('태그를 입력할 수 있다', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CreateLog />);

    const tagInputs = screen.getAllByPlaceholderText(/태그 \d/);

    await user.type(tagInputs[0], 'React');
    await user.type(tagInputs[1], 'Testing');
    await user.type(tagInputs[2], 'Vitest');

    expect(tagInputs[0]).toHaveValue('React');
    expect(tagInputs[1]).toHaveValue('Testing');
    expect(tagInputs[2]).toHaveValue('Vitest');
  });

  it('AI 질문 생성하기 버튼을 클릭하면 질문이 생성된다', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CreateLog />);

    const aiButton = screen.getByRole('button', { name: '🤖 질문 생성하기' });
    await user.click(aiButton);

    // 텍스트를 더 유연하게 찾기
    await waitFor(
      () => {
        expect(screen.getByText(/AI가 생성한 질문이/)).toBeInTheDocument();
      },
      { timeout: 5000 }
    );

    await waitFor(
      () => {
        expect(
          screen.getByRole('button', { name: '💡 질문 추가하기' })
        ).toBeInTheDocument();
      },
      { timeout: 1000 }
    );
  });

  it('제목이나 내용이 비어있으면 작성 완료 버튼이 비활성화된다', () => {
    renderWithProviders(<CreateLog />);

    const submitButton = screen.getByRole('button', { name: '작성 완료' });
    expect(submitButton).toBeDisabled();
  });

  it('폼을 작성하고 제출할 수 있다', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CreateLog />);

    // 폼 작성
    await user.type(screen.getByLabelText('제목'), '테스트 개발일지');
    await user.type(
      screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/),
      '테스트 내용'
    );

    const submitButton = screen.getByRole('button', { name: '작성 완료' });
    expect(submitButton).toBeEnabled();

    await user.click(submitButton);

    // 성공 메시지와 페이지 이동 확인
    await waitFor(
      () => {
        expect(mockNavigate).toHaveBeenCalledWith('/');
      },
      { timeout: 5000 }
    );
  });
});
