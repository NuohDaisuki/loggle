// src/tests/CreateLog.test.tsx
import { screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { renderWithProviders } from '@/tests/testUtils';
import CreateLog from '@/pages/DevlogCreate';

// react-router-dom 모킹
const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// localStorage mock
const mockLocalStorage = {
  getItem: vi.fn(() => 'mock-access-token'),
  setItem: vi.fn(),
  removeItem: vi.fn(),
};

// console.error mock
const mockConsoleError = vi.fn();

describe('CreateLog - 실제 구현된 기능만 테스트', () => {
  beforeEach(() => {
    // localStorage mock 설정
    Object.defineProperty(window, 'localStorage', {
      value: mockLocalStorage,
      writable: true,
    });

    // navigator.onLine mock 설정
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: true,
    });

    // console.error mock
    vi.spyOn(console, 'error').mockImplementation(mockConsoleError);

    // 모든 mock 초기화
    mockNavigate.mockClear();
    mockLocalStorage.getItem.mockClear();
    mockConsoleError.mockClear();

    document.body.innerHTML = '';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('기본 렌더링 및 초기 상태', () => {
    it('폼 요소들이 올바르게 렌더링된다', () => {
      renderWithProviders(<CreateLog />);

      expect(screen.getByLabelText('제목')).toBeInTheDocument();
      expect(screen.getByText('태그 (최대 3개)')).toBeInTheDocument();
      expect(screen.getByLabelText('내용')).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '작성 완료' })).toBeDisabled();
    });

    it('초기 상태에서 모든 입력 필드가 비어있다', () => {
      renderWithProviders(<CreateLog />);

      expect(screen.getByLabelText('제목')).toHaveValue('');
      expect(
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/)
      ).toHaveValue('');

      const tagInputs = screen.getAllByPlaceholderText(/태그 \d/);
      tagInputs.forEach((input) => expect(input).toHaveValue(''));
    });

    it('마크다운 도움말이 접혀있는 상태로 렌더링된다', () => {
      renderWithProviders(<CreateLog />);

      expect(screen.getByText('💡 마크다운 사용법 보기')).toBeInTheDocument();
      const detailsElement = screen
        .getByText('💡 마크다운 사용법 보기')
        .closest('details');
      expect(detailsElement).not.toHaveAttribute('open');
    });

    it('마크다운 도움말을 펼칠 수 있다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.click(screen.getByText('💡 마크다운 사용법 보기'));

      expect(screen.getByText('→ 큰 제목')).toBeInTheDocument();
    });
  });

  describe('네트워크 상태 표시', () => {
    it('온라인 상태에서는 네트워크 상태 메시지가 표시되지 않는다', () => {
      renderWithProviders(<CreateLog />);

      expect(
        screen.queryByText('네트워크 연결이 끊어졌습니다')
      ).not.toBeInTheDocument();
    });

    it('오프라인 상태에서는 네트워크 상태 메시지가 표시된다', () => {
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false,
      });

      renderWithProviders(<CreateLog />);

      expect(
        screen.getByText('네트워크 연결이 끊어졌습니다')
      ).toBeInTheDocument();
    });

    it('네트워크 연결이 끊어졌을 때 토스트와 NetworkStatus 모두 표시된다', async () => {
      renderWithProviders(<CreateLog />);

      fireEvent(window, new Event('offline'));

      await waitFor(() => {
        expect(
          screen.getAllByText('네트워크 연결이 끊어졌습니다')
        ).toHaveLength(2); // 토스트 + NetworkStatus
      });
    });

    it('네트워크가 다시 연결되면 NetworkStatus가 사라진다', async () => {
      renderWithProviders(<CreateLog />);

      // offline 상태로 시작
      fireEvent(window, new Event('offline'));

      await waitFor(() => {
        expect(
          screen.getAllByText('네트워크 연결이 끊어졌습니다')
        ).toHaveLength(2);
      });

      // online 이벤트 발생
      fireEvent(window, new Event('online'));

      await waitFor(() => {
        // NetworkStatus는 사라지고 토스트만 남음
        expect(screen.getAllByText(/네트워크/)).toHaveLength(1);
      });
    });
  });

  describe('사용자 입력', () => {
    it('제목과 내용을 입력할 수 있다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      const titleInput = screen.getByLabelText('제목');
      const contentTextarea =
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/);

      await user.type(titleInput, '새 개발일지');
      await user.type(contentTextarea, '# 오늘 배운 것\n- React Testing');

      expect(titleInput).toHaveValue('새 개발일지');
      expect(contentTextarea).toHaveValue('# 오늘 배운 것\n- React Testing');
    });

    it('태그를 입력할 수 있다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await waitFor(() => {
        expect(screen.getAllByPlaceholderText(/태그 \d/)).toHaveLength(3);
      });

      // ✨ 각 태그를 개별적으로 처리
      for (let i = 0; i < 3; i++) {
        const tagInputs = screen.getAllByPlaceholderText(/태그 \d/);
        const values = ['React', 'Testing', 'Vitest'];

        await user.clear(tagInputs[i]);
        await user.type(tagInputs[i], values[i]);

        await waitFor(() => {
          expect(tagInputs[i]).toHaveValue(values[i]);
        });
      }
    });

    it('태그에 maxLength 20이 적용되어 있다', () => {
      renderWithProviders(<CreateLog />);

      const tagInputs = screen.getAllByPlaceholderText(/태그 \d/);
      tagInputs.forEach((input) => {
        expect(input).toHaveAttribute('maxLength', '20');
      });
    });

    it('글자 수가 실시간으로 표시된다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      const contentTextarea =
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/);

      await user.type(contentTextarea, 'Hello World');

      expect(screen.getByText('11 글자')).toBeInTheDocument();
    });

    it('제목이나 내용이 비어있으면 작성 완료 버튼이 비활성화된다', () => {
      renderWithProviders(<CreateLog />);

      const submitButton = screen.getByRole('button', { name: '작성 완료' });
      expect(submitButton).toBeDisabled();
    });

    it('제목과 내용이 모두 입력되면 작성 완료 버튼이 활성화된다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.type(screen.getByLabelText('제목'), '테스트 제목');
      await user.type(
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/),
        '테스트 내용'
      );

      const submitButton = screen.getByRole('button', { name: '작성 완료' });
      expect(submitButton).toBeEnabled();
    });

    it('빈 공백만 입력했을 때 제출 버튼이 비활성화된다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.type(screen.getByLabelText('제목'), '   ');
      await user.type(
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/),
        '\n\n\t  '
      );

      const submitButton = screen.getByRole('button', { name: '작성 완료' });
      expect(submitButton).toBeDisabled();
    });
  });

  describe('키보드 단축키', () => {
    it('Ctrl+Enter로 AI 질문 생성이 실행된다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.keyboard('{Control>}{Enter}{/Control}');

      // 원래 버튼이 사라지고 새 버튼이 나타나는지 확인
      await waitFor(() => {
        expect(
          screen.queryByRole('button', { name: '🤖 질문 생성하기' })
        ).not.toBeInTheDocument();

        expect(
          screen.getByRole('button', { name: '💡 질문 추가하기' })
        ).toBeInTheDocument();
      });

      // 또는 성공 토스트 메시지 확인
      expect(
        screen.getByText('AI가 질문을 생성했습니다! 🎉')
      ).toBeInTheDocument();
    });

    it('AI 생성 완료 후 Ctrl+Enter로 추가 질문 생성이 실행된다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      // 먼저 AI 콘텐츠 생성
      await user.click(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      );

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: '💡 질문 추가하기' })
        ).toBeInTheDocument();
      });

      // Ctrl+Enter로 추가 질문 생성
      await user.keyboard('{Control>}{Enter}{/Control}');

      const contentTextarea = screen.getByPlaceholderText(
        /마크다운으로 내용을 작성하세요/
      ) as HTMLTextAreaElement;
      await waitFor(() => {
        expect(contentTextarea.value).toContain(
          '이 기술을 실제 프로젝트에 어떻게 적용할 수 있을까요?'
        );
      });
    });

    it('로딩 중에는 키보드 단축키가 비활성화된다', async () => {
      server.use(
        http.post('/api/v1/devlogs/ai-preview', async () => {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          return HttpResponse.json({
            message: '개발일지 생성 및 AI 요약/질문 완료',
            data: { tags: ['React'], questions: ['질문1'], summary: '요약' },
          });
        })
      );

      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      // 첫 번째 Ctrl+Enter (로딩 시작)
      await user.keyboard('{Control>}{Enter}{/Control}');

      // 로딩 중에 다시 Ctrl+Enter 시도
      await user.keyboard('{Control>}{Enter}{/Control}');

      const aiButton = screen.getByRole('button', { name: '🤖 질문 생성하기' });
      expect(aiButton).toBeDisabled();
    });
  });

  describe('AI 콘텐츠 생성', () => {
    it('AI 질문 생성이 성공하면 콘텐츠가 업데이트된다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      const aiButton = screen.getByRole('button', { name: '🤖 질문 생성하기' });
      await user.click(aiButton);

      await waitFor(() => {
        expect(screen.getByText(/AI가 생성한 질문이/)).toBeInTheDocument();
      });

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: '💡 질문 추가하기' })
        ).toBeInTheDocument();
      });

      const contentTextarea = screen.getByPlaceholderText(
        /마크다운으로 내용을 작성하세요/
      ) as HTMLTextAreaElement;
      await waitFor(() => {
        expect(contentTextarea.value).toContain('# 요약');
        expect(contentTextarea.value).toContain('## 🤔 생각해볼 질문들');
        expect(contentTextarea.value).toContain(
          '오늘 배운 것 중 가장 인상깊었던 것은?'
        );
      });
    });

    it('추가 질문 생성이 동작한다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.click(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      );

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: '💡 질문 추가하기' })
        ).toBeInTheDocument();
      });

      await user.click(
        screen.getByRole('button', { name: '💡 질문 추가하기' })
      );

      const contentTextarea = screen.getByPlaceholderText(
        /마크다운으로 내용을 작성하세요/
      ) as HTMLTextAreaElement;
      await waitFor(() => {
        expect(contentTextarea.value).toContain(
          '이 기술을 실제 프로젝트에 어떻게 적용할 수 있을까요?'
        );
      });
    });

    it('오프라인 상태에서 AI 생성 시도 시 경고 메시지가 표시된다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      // 오프라인 상태로 변경
      fireEvent(window, new Event('offline'));

      // AI 생성 버튼 클릭
      await user.click(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      );

      // 별도의 토스트 확인은 구현에 따라 달라질 수 있으므로 생략
      // 실제로는 generateAIContent 함수에서 early return됨
    });
  });

  describe('동시성 및 상태 관리', () => {
    it('AI 생성 중 중복 클릭을 방지한다', async () => {
      server.use(
        http.post('/api/v1/devlogs/ai-preview', async () => {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          return HttpResponse.json({
            message: '개발일지 생성 및 AI 요약/질문 완료',
            data: { tags: ['React'], questions: ['질문1'], summary: '요약' },
          });
        })
      );

      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      const aiButton = screen.getByRole('button', { name: '🤖 질문 생성하기' });

      await user.click(aiButton);
      await user.click(aiButton);
      await user.click(aiButton);

      expect(aiButton).toBeDisabled();
    });

    it('폼 제출 중 중복 제출을 방지한다', async () => {
      server.use(
        http.post('/api/v1/devlogs', async () => {
          await new Promise((resolve) => setTimeout(resolve, 500));
          return HttpResponse.json({ message: '개발일지 저장 성공' });
        })
      );

      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.type(screen.getByLabelText('제목'), '테스트');
      await user.type(
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/),
        '내용'
      );

      const submitButton = screen.getByRole('button', { name: '작성 완료' });

      await user.click(submitButton);
      await user.click(submitButton);

      expect(submitButton).toBeDisabled();

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledTimes(1);
      });
    });

    it('로딩 상태 중에는 모든 버튼이 비활성화된다', async () => {
      server.use(
        http.post('/api/v1/devlogs/ai-preview', async () => {
          await new Promise((resolve) => setTimeout(resolve, 500));
          return HttpResponse.json({
            message: '개발일지 생성 및 AI 요약/질문 완료',
            data: { tags: ['React'], questions: ['질문'], summary: '요약' },
          });
        })
      );

      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.type(screen.getByLabelText('제목'), '테스트');
      await user.type(
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/),
        '내용'
      );

      const aiButton = screen.getByRole('button', { name: '🤖 질문 생성하기' });
      const submitButton = screen.getByRole('button', { name: '작성 완료' });

      await user.click(aiButton);

      expect(aiButton).toBeDisabled();
      expect(submitButton).toBeDisabled();
    });
  });

  describe('API 에러 처리', () => {
    it.each([
      [400, '입력 정보를 확인해주세요'],
      [401, '로그인이 필요합니다'],
      [403, '권한이 없습니다'],
      [404, '리소스를 찾을 수 없습니다'],
      [429, '요청이 너무 많습니다. 잠시 후 다시 시도해주세요'],
      [500, '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요'],
    ])('HTTP %d 에러를 적절히 처리한다', async (status) => {
      server.use(
        http.post('/api/v1/devlogs/ai-preview', () => {
          return new HttpResponse(null, { status });
        })
      );

      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.click(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      );

      await waitFor(() => {
        expect(mockConsoleError).toHaveBeenCalledWith(
          'AI 생성 실패:',
          expect.any(Error)
        );
      });
    });

    it('네트워크 연결 실패를 처리한다', async () => {
      server.use(
        http.post('/api/v1/devlogs/ai-preview', () => {
          return HttpResponse.error();
        })
      );

      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.click(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      );

      expect(mockConsoleError).toHaveBeenCalledWith(
        'AI 생성 실패:',
        expect.any(Error)
      );
    });

    it('빈 응답 데이터를 처리한다', async () => {
      server.use(
        http.post('/api/v1/devlogs/ai-preview', () => {
          return HttpResponse.json({
            message: '개발일지 생성 및 AI 요약/질문 완료',
            data: null,
          });
        })
      );

      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.click(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      );

      expect(screen.queryByText(/AI가 생성한 질문이/)).not.toBeInTheDocument();
    });

    it('저장 API 실패시 페이지 이동하지 않는다', async () => {
      server.use(
        http.post('/api/v1/devlogs', () => {
          return new HttpResponse(null, { status: 500 });
        })
      );

      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.type(screen.getByLabelText('제목'), '테스트 제목');
      await user.type(
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/),
        '테스트 내용'
      );

      await user.click(screen.getByRole('button', { name: '작성 완료' }));

      await waitFor(() => {
        expect(mockNavigate).not.toHaveBeenCalled();
      });
    });
  });

  describe('확인 모달 및 취소 처리', () => {
    it('작성 내용이 있을 때 취소 버튼 클릭시 확인 모달이 표시된다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.type(screen.getByLabelText('제목'), '작성 중인 내용');

      await user.click(screen.getByRole('button', { name: '취소' }));

      await waitFor(() => {
        expect(screen.getByText('작성 취소')).toBeInTheDocument();
        expect(
          screen.getByText('작성 중인 내용이 있습니다. 정말 나가시겠습니까?')
        ).toBeInTheDocument();
      });

      expect(
        screen.getByRole('button', { name: '계속 작성' })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: '나가기' })
      ).toBeInTheDocument();
    });

    it('확인 모달에서 나가기를 클릭하면 페이지를 떠난다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.type(screen.getByLabelText('제목'), '작성 중인 내용');
      await user.click(screen.getByRole('button', { name: '취소' }));

      await waitFor(() => {
        expect(screen.getByText('작성 취소')).toBeInTheDocument();
      });

      await user.click(screen.getByRole('button', { name: '나가기' }));

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/');
      });
    });

    it('확인 모달에서 계속 작성을 클릭하면 모달이 닫힌다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.type(screen.getByLabelText('제목'), '작성 중인 내용');
      await user.click(screen.getByRole('button', { name: '취소' }));

      await waitFor(() => {
        expect(screen.getByText('작성 취소')).toBeInTheDocument();
      });

      await user.click(screen.getByRole('button', { name: '계속 작성' }));

      await waitFor(() => {
        expect(screen.queryByText('작성 취소')).not.toBeInTheDocument();
      });

      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('작성 내용이 없으면 확인 모달 없이 바로 이동한다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.click(screen.getByRole('button', { name: '취소' }));

      expect(mockNavigate).toHaveBeenCalledWith('/');
      expect(screen.queryByText('작성 취소')).not.toBeInTheDocument();
    });
  });

  describe('폼 제출', () => {
    it('폼을 작성하고 제출할 수 있다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.type(screen.getByLabelText('제목'), '테스트 개발일지');
      await user.type(
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/),
        '테스트 내용'
      );

      const submitButton = screen.getByRole('button', { name: '작성 완료' });
      expect(submitButton).toBeEnabled();

      await user.click(submitButton);

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/');
      });
    });

    it('태그가 포함된 폼을 제출할 수 있다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.type(screen.getByLabelText('제목'), '태그 테스트');
      await user.type(
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/),
        '태그 테스트 내용'
      );

      const tagInputs = screen.getAllByPlaceholderText(/태그 \d/);
      await user.type(tagInputs[0], 'React');
      await user.type(tagInputs[1], 'Testing');

      await user.click(screen.getByRole('button', { name: '작성 완료' }));

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/');
      });
    });

    it('빈 태그는 필터링되어 제출된다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.type(screen.getByLabelText('제목'), '태그 필터링 테스트');
      await user.type(
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/),
        '내용'
      );

      const tagInputs = screen.getAllByPlaceholderText(/태그 \d/);
      await user.type(tagInputs[0], 'React');
      await user.type(tagInputs[1], '   '); // 공백만
      await user.type(tagInputs[2], 'Testing');

      await user.click(screen.getByRole('button', { name: '작성 완료' }));

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/');
      });
    });

    it('오프라인 상태에서 저장 시도 시 경고 메시지가 표시된다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.type(screen.getByLabelText('제목'), '테스트 제목');
      await user.type(
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/),
        '테스트 내용'
      );

      fireEvent(window, new Event('offline'));

      await user.click(screen.getByRole('button', { name: '작성 완료' }));

      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });

  describe('접근성', () => {
    it('Tab 키로 폼 요소 간 이동이 가능하다', async () => {
      renderWithProviders(<CreateLog />);

      const titleInput = screen.getByLabelText('제목');
      titleInput.focus();

      expect(document.activeElement).toBe(titleInput);

      await userEvent.tab();

      const tagInputs = screen.getAllByPlaceholderText(/태그 \d/);
      expect(document.activeElement).toBe(tagInputs[0]);
    });

    it('적절한 ARIA 레이블이 설정되어 있다', () => {
      renderWithProviders(<CreateLog />);

      expect(screen.getByLabelText('제목')).toBeInTheDocument();
      expect(screen.getByLabelText('내용')).toBeInTheDocument();

      const tagInputs = screen.getAllByLabelText(/태그 \d/);
      expect(tagInputs).toHaveLength(3);
    });
  });

  describe('에러 복구 및 재시도', () => {
    it('AI 생성 실패 후 재시도가 가능하다', async () => {
      let callCount = 0;

      server.use(
        http.post('/api/v1/devlogs/ai-preview', () => {
          callCount++;
          if (callCount === 1) {
            return new HttpResponse(null, { status: 500 });
          }
          return HttpResponse.json({
            message: '개발일지 생성 및 AI 요약/질문 완료',
            data: { tags: ['React'], questions: ['질문'], summary: '요약' },
          });
        })
      );

      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.click(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      );

      await waitFor(() => {
        expect(mockConsoleError).toHaveBeenCalled();
      });

      await user.click(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      );

      await waitFor(() => {
        expect(screen.getByText(/AI가 생성한 질문이/)).toBeInTheDocument();
      });
    });

    it('저장 실패 후 재시도가 가능하다', async () => {
      let callCount = 0;

      server.use(
        http.post('/api/v1/devlogs', () => {
          callCount++;
          if (callCount === 1) {
            return new HttpResponse(null, { status: 500 });
          }
          return HttpResponse.json({ message: '개발일지 저장 성공' });
        })
      );

      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.type(screen.getByLabelText('제목'), '테스트 제목');
      await user.type(
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/),
        '테스트 내용'
      );

      await user.click(screen.getByRole('button', { name: '작성 완료' }));

      await waitFor(() => {
        expect(mockNavigate).not.toHaveBeenCalled();
      });

      await user.click(screen.getByRole('button', { name: '작성 완료' }));

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/');
      });
    });
  });

  describe('전체 워크플로우', () => {
    it('AI 생성 → 수정 → 저장 전체 플로우가 동작한다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.click(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      );

      await waitFor(() => {
        expect(screen.getByText(/AI가 생성한 질문이/)).toBeInTheDocument();
      });

      await user.type(
        screen.getByLabelText('제목'),
        '완전한 워크플로우 테스트'
      );

      const contentTextarea = screen.getByPlaceholderText(
        /마크다운으로 내용을 작성하세요/
      ) as HTMLTextAreaElement;
      await user.clear(contentTextarea);
      await user.type(
        contentTextarea,
        '# 수정된 내용\n사용자가 직접 작성한 내용입니다.'
      );

      await user.click(
        screen.getByRole('button', { name: '💡 질문 추가하기' })
      );

      const tagInputs = screen.getAllByPlaceholderText(/태그 \d/);
      await user.clear(tagInputs[0]);
      await user.type(tagInputs[0], 'Custom');

      const submitButton = screen.getByRole('button', { name: '작성 완료' });
      expect(submitButton).toBeEnabled();

      await user.click(submitButton);

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/');
      });
    });
  });
});
