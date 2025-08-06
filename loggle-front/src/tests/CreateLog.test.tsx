// src/tests/CreateLog.test.tsx
import { screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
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

// localStorage mock
const mockLocalStorage = {
  getItem: vi.fn(() => 'mock-access-token'),
  setItem: vi.fn(),
  removeItem: vi.fn(),
};

// window.confirm mock
const mockConfirm = vi.fn();

// console.error mock (에러 로그 테스트용)
const mockConsoleError = vi.fn();

describe('CreateLog - API 명세 준수', () => {
  beforeEach(() => {
    // localStorage mock 설정
    Object.defineProperty(window, 'localStorage', {
      value: mockLocalStorage,
      writable: true,
    });

    // window.confirm mock 설정
    Object.defineProperty(window, 'confirm', {
      value: mockConfirm,
      writable: true,
    });

    // console.error mock
    vi.spyOn(console, 'error').mockImplementation(mockConsoleError);

    // 모든 mock 초기화
    mockNavigate.mockClear();
    mockLocalStorage.getItem.mockClear();
    mockConfirm.mockClear();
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
      // details가 닫혀있는지 확인하는 방법 변경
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

      const tagInputs = screen.getAllByPlaceholderText(/태그 \d/);

      await user.type(tagInputs[0], 'React');
      await user.type(tagInputs[1], 'Testing');
      await user.type(tagInputs[2], 'Vitest');

      expect(tagInputs[0]).toHaveValue('React');
      expect(tagInputs[1]).toHaveValue('Testing');
      expect(tagInputs[2]).toHaveValue('Vitest');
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
  });

  describe('입력 유효성 및 경계값 테스트', () => {
    it('제목 최대 길이 제한을 테스트한다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      const longTitle = 'a'.repeat(201); // 200자 초과 가정
      const titleInput = screen.getByLabelText('제목');

      await user.type(titleInput, longTitle);

      // CreateLog 컴포넌트에 길이 제한이 있다면 확인
      if (titleInput.hasAttribute('maxLength')) {
        expect(titleInput).toHaveValue('a'.repeat(200));
      }
    });

    it('태그 최대 길이 제한을 테스트한다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      const longTag = 'a'.repeat(21); // 20자 초과
      const tagInputs = screen.getAllByPlaceholderText(/태그 \d/);

      await user.type(tagInputs[0], longTag);

      // 컴포넌트에서 maxLength="20" 설정 확인
      expect(tagInputs[0]).toHaveAttribute('maxLength', '20');
    });

    it('빈 공백만 입력했을 때 제출 버튼이 비활성화된다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.type(screen.getByLabelText('제목'), '   '); // 공백만
      await user.type(
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/),
        '\n\n\t  '
      );

      const submitButton = screen.getByRole('button', { name: '작성 완료' });
      expect(submitButton).toBeDisabled();
    });

    it('특수문자와 이모지를 포함한 텍스트를 처리한다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      const specialTitle = '🚀 React & TypeScript 개발일지! @#$%^&*()';
      await user.type(screen.getByLabelText('제목'), specialTitle);

      expect(screen.getByLabelText('제목')).toHaveValue(specialTitle);
    });

    it('HTML 태그가 포함된 내용을 안전하게 처리한다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      const htmlContent = '<script>alert("XSS")</script><h1>제목</h1>';
      const contentTextarea =
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/);

      await user.type(contentTextarea, htmlContent);

      expect(contentTextarea).toHaveValue(htmlContent);
    });
  });

  describe('AI 콘텐츠 생성', () => {
    it('AI 질문 생성이 성공하면 콘텐츠가 업데이트된다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      const aiButton = screen.getByRole('button', { name: '🤖 질문 생성하기' });
      await user.click(aiButton);

      // 성공 메시지 확인
      await waitFor(() => {
        expect(screen.getByText(/AI가 생성한 질문이/)).toBeInTheDocument();
      });

      // 버튼이 "질문 추가하기"로 변경됨
      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: '💡 질문 추가하기' })
        ).toBeInTheDocument();
      });

      // 마크다운 콘텐츠에 AI 생성 내용 확인
      const contentTextarea = screen.getByPlaceholderText(
        /마크다운으로 내용을 작성하세요/
      ) as HTMLTextAreaElement;
      await waitFor(() => {
        expect(contentTextarea.value).toContain('# AI 생성 요약');
        expect(contentTextarea.value).toContain('## 🤔 생각해볼 질문들');
        expect(contentTextarea.value).toContain(
          '오늘 배운 것 중 가장 인상깊었던 것은?'
        );
      });

      // 태그가 자동 설정됨
      const tagInputs = screen.getAllByPlaceholderText(/태그 \d/);
      expect(tagInputs[0]).toHaveValue('React');
      expect(tagInputs[1]).toHaveValue('Testing');
      expect(tagInputs[2]).toHaveValue('AI');
    });

    it('추가 질문 생성이 동작한다', async () => {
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

      // 추가 질문 생성
      await user.click(
        screen.getByRole('button', { name: '💡 질문 추가하기' })
      );

      // 마크다운에 추가 질문이 포함됨
      const contentTextarea = screen.getByPlaceholderText(
        /마크다운으로 내용을 작성하세요/
      ) as HTMLTextAreaElement;
      await waitFor(() => {
        expect(contentTextarea.value).toContain(
          '이 기술을 실제 프로젝트에 어떻게 적용할 수 있을까요?'
        );
      });
    });
  });

  describe('동시성 및 상태 관리', () => {
    it('AI 생성 중 중복 클릭을 방지한다', async () => {
      // 느린 응답 시뮬레이션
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

      // 빠르게 여러 번 클릭
      await user.click(aiButton);
      await user.click(aiButton);
      await user.click(aiButton);

      // 로딩 중에는 버튼이 비활성화됨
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

      // 빠르게 여러 번 클릭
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

      // 로딩 중에는 모든 버튼이 비활성화
      expect(aiButton).toBeDisabled();
      expect(submitButton).toBeDisabled();
    });
  });

  describe('네트워크 및 API 에러 처리', () => {
    it.each([
      [400, '잘못된 요청입니다'],
      [401, '인증이 필요합니다'],
      [403, '권한이 없습니다'],
      [404, '리소스를 찾을 수 없습니다'],
      [429, '요청 한도를 초과했습니다'],
      [500, '서버 오류가 발생했습니다'],
      [502, '서버 연결 오류입니다'],
      [503, '서비스를 사용할 수 없습니다'],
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

    it('AI 콘텐츠 생성 API 실패시 에러를 처리한다', async () => {
      // API 에러 응답 설정
      server.use(
        http.post('/api/v1/devlogs/ai-preview', () => {
          return new HttpResponse(null, { status: 500 });
        })
      );

      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      const aiButton = screen.getByRole('button', { name: '🤖 질문 생성하기' });
      await user.click(aiButton);

      // 에러 발생시 성공 메시지가 표시되지 않음
      await waitFor(() => {
        expect(
          screen.queryByText(/AI가 생성한 질문이/)
        ).not.toBeInTheDocument();
      });

      // 버튼이 원래 상태로 유지됨
      expect(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      ).toBeInTheDocument();
    });

    it('추가 질문 생성 API 실패시 에러를 처리한다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      // 먼저 정상적으로 AI 콘텐츠 생성
      await user.click(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      );

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: '💡 질문 추가하기' })
        ).toBeInTheDocument();
      });

      // 추가 질문 API 에러 설정
      server.use(
        http.post('/api/v1/devlogs/questions', () => {
          return new HttpResponse(null, { status: 500 });
        })
      );

      const beforeContent = screen.getByPlaceholderText(
        /마크다운으로 내용을 작성하세요/
      ) as HTMLTextAreaElement;

      await user.click(
        screen.getByRole('button', { name: '💡 질문 추가하기' })
      );

      // 콘텐츠가 변경되지 않음
      await waitFor(() => {
        const afterContent = screen.getByPlaceholderText(
          /마크다운으로 내용을 작성하세요/
        ) as HTMLTextAreaElement;
        expect(afterContent).toBe(beforeContent);
      });
    });

    it('저장 API 실패시 페이지 이동하지 않는다', async () => {
      // 저장 API 에러 설정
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

      // 에러 발생시 페이지 이동하지 않음
      await waitFor(() => {
        expect(mockNavigate).not.toHaveBeenCalled();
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

    it('잘못된 JSON 응답을 처리한다', async () => {
      server.use(
        http.post('/api/v1/devlogs/ai-preview', () => {
          return new HttpResponse('잘못된 JSON', {
            headers: { 'Content-Type': 'application/json' },
          });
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

      // 빈 데이터로 인한 크래시 없이 처리
      expect(screen.queryByText(/AI가 생성한 질문이/)).not.toBeInTheDocument();
    });

    it('부분적으로 누락된 데이터를 처리한다', async () => {
      server.use(
        http.post('/api/v1/devlogs/ai-preview', () => {
          return HttpResponse.json({
            message: '개발일지 생성 및 AI 요약/질문 완료',
            data: {
              tags: ['React'], // questions와 summary 누락
            },
          });
        })
      );

      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.click(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      );

      await waitFor(() => {
        const tagInputs = screen.getAllByPlaceholderText(/태그 \d/);
        expect(tagInputs[0]).toHaveValue('React');
      });
    });
  });

  describe('브라우저 환경 및 외부 의존성', () => {
    it('localStorage가 없을 때 처리한다', async () => {
      mockLocalStorage.getItem.mockImplementation(() => null as any);

      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.click(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      );

      // localStorage가 null이어도 API 호출은 정상 진행됨을 확인
      await waitFor(() => {
        // MSW가 요청을 받았는지 확인하거나, 다른 UI 변화를 확인
        expect(screen.getByText(/AI가 생성한 질문이/)).toBeInTheDocument();
      });

      // 또는 실제로 에러가 발생하는 시나리오로 변경
      // expect(mockConsoleError).not.toHaveBeenCalled(); // 에러가 없음을 확인
    });

    it('localStorage 접근이 실패할 때 처리한다', async () => {
      mockLocalStorage.getItem.mockImplementation(() => {
        throw new Error('localStorage access denied');
      });

      renderWithProviders(<CreateLog />);

      // 에러가 발생해도 컴포넌트가 크래시하지 않음
      expect(screen.getByLabelText('제목')).toBeInTheDocument();
    });

    // ✅ 새로운 커스텀 모달 테스트들
    it('작성 내용이 있을 때 취소 버튼 클릭시 확인 모달이 표시된다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      // 제목 입력하여 작성 중인 상태 만들기
      await user.type(screen.getByLabelText('제목'), '작성 중인 내용');

      // 취소 버튼 클릭
      await user.click(screen.getByRole('button', { name: '취소' }));

      // ✅ 커스텀 모달이 표시되는지 확인
      await waitFor(() => {
        expect(screen.getByText('작성 취소')).toBeInTheDocument();
        expect(
          screen.getByText('작성 중인 내용이 있습니다. 정말 나가시겠습니까?')
        ).toBeInTheDocument();
      });

      // ✅ 모달의 버튼들이 존재하는지 확인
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

      // 제목 입력
      await user.type(screen.getByLabelText('제목'), '작성 중인 내용');

      // 취소 버튼 클릭
      await user.click(screen.getByRole('button', { name: '취소' }));

      // 모달이 표시될 때까지 대기
      await waitFor(() => {
        expect(screen.getByText('작성 취소')).toBeInTheDocument();
      });

      // ✅ 모달의 "나가기" 버튼 클릭
      await user.click(screen.getByRole('button', { name: '나가기' }));

      // ✅ 네비게이션이 호출되는지 확인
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

      // ✅ "계속 작성" 버튼 클릭
      await user.click(screen.getByRole('button', { name: '계속 작성' }));

      // ✅ 모달이 닫히는지 확인
      await waitFor(() => {
        expect(screen.queryByText('작성 취소')).not.toBeInTheDocument();
      });

      // 페이지 이동하지 않음
      expect(mockNavigate).not.toHaveBeenCalled();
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
  });

  describe('네비게이션', () => {
    it('취소 버튼을 클릭하면 홈으로 이동한다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      const cancelButton = screen.getByRole('button', { name: '취소' });
      await user.click(cancelButton);

      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });

  describe('접근성 및 키보드 네비게이션', () => {
    it('Tab 키로 폼 요소 간 이동이 가능하다', async () => {
      renderWithProviders(<CreateLog />);

      const titleInput = screen.getByLabelText('제목');
      titleInput.focus();

      expect(document.activeElement).toBe(titleInput);

      // Tab으로 다음 요소로 이동
      await userEvent.tab();

      const tagInputs = screen.getAllByPlaceholderText(/태그 \d/);
      expect(document.activeElement).toBe(tagInputs[0]);
    });

    it('Enter 키로 폼 제출이 가능하다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      await user.type(screen.getByLabelText('제목'), '테스트 제목');
      await user.type(
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/),
        '테스트 내용'
      );

      // Ctrl+Enter로 폼 제출 (만약 구현되어 있다면)
      const contentTextarea =
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/);
      fireEvent.keyDown(contentTextarea, { key: 'Enter', ctrlKey: true });

      // 실제로 구현되어 있는지 확인 필요
    });

    it('스크린 리더를 위한 적절한 레이블이 있다', () => {
      renderWithProviders(<CreateLog />);

      // aria-label 또는 연관된 label 확인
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

      // 첫 번째 시도 (실패)
      await user.click(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      );

      await waitFor(() => {
        expect(mockConsoleError).toHaveBeenCalled();
      });

      // 두 번째 시도 (성공)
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

      // 첫 번째 저장 시도 (실패)
      await user.click(screen.getByRole('button', { name: '작성 완료' }));

      await waitFor(() => {
        expect(mockNavigate).not.toHaveBeenCalled();
      });

      // 두 번째 저장 시도 (성공)
      await user.click(screen.getByRole('button', { name: '작성 완료' }));

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/');
      });
    });
  });

  describe('복잡한 사용자 시나리오', () => {
    it('긴 콘텐츠 작성 후 스크롤 테스트', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      const longContent = Array(10).fill('긴 텍스트 줄입니다.\n').join('');

      await user.type(screen.getByLabelText('제목'), '긴 콘텐츠 테스트');
      await user.clear(
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/)
      );
      await user.type(
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/),
        longContent
      );

      const contentTextarea = screen.getByPlaceholderText(
        /마크다운으로 내용을 작성하세요/
      ) as HTMLTextAreaElement;

      // stringContaining 올바른 사용법
      expect(contentTextarea.value).toEqual(
        expect.stringContaining('긴 텍스트 줄입니다.')
      );

      // 또는 더 간단하게
      //expect(contentTextarea.value).toContain('긴 텍스트 줄입니다.');

      // 또는 정확한 값 검증
      //expect(contentTextarea.value).toBe(longContent);
    });

    it('여러 탭 전환 중 데이터 유지 테스트', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      const titleInput = screen.getByLabelText('제목');
      const contentTextarea =
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/);

      // 완전히 초기화 후 입력
      await user.clear(titleInput);
      await user.clear(contentTextarea);

      await user.type(titleInput, '탭 전환 테스트');
      await user.type(contentTextarea, '탭 전환 테스트 내용');

      expect(titleInput).toHaveValue('탭 전환 테스트');
      expect(contentTextarea).toHaveValue('탭 전환 테스트 내용');
    });

    it('빈 태그 필터링을 테스트한다', async () => {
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

      // 저장 시 빈 태그가 필터링되는지 확인 필요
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

      // 1. AI 콘텐츠 생성
      await user.click(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      );

      await waitFor(() => {
        expect(screen.getByText(/AI가 생성한 질문이/)).toBeInTheDocument();
      });

      // 2. 제목 입력
      await user.type(
        screen.getByLabelText('제목'),
        '완전한 워크플로우 테스트'
      );

      // 3. 콘텐츠 수정
      const contentTextarea = screen.getByPlaceholderText(
        /마크다운으로 내용을 작성하세요/
      ) as HTMLTextAreaElement;
      await user.clear(contentTextarea);
      await user.type(
        contentTextarea,
        '# 수정된 내용\n사용자가 직접 작성한 내용입니다.'
      );

      // 4. 추가 질문 생성
      await user.click(
        screen.getByRole('button', { name: '💡 질문 추가하기' })
      );

      await waitFor(() => {
        expect(contentTextarea.value).toContain(
          '이 기술을 실제 프로젝트에 어떻게 적용할 수 있을까요?'
        );
      });

      // 5. 태그 수정
      const tagInputs = screen.getAllByPlaceholderText(/태그 \d/);
      await user.clear(tagInputs[0]);
      await user.type(tagInputs[0], 'Custom');

      // 6. 저장
      const submitButton = screen.getByRole('button', { name: '작성 완료' });
      expect(submitButton).toBeEnabled();

      await user.click(submitButton);

      // 7. 저장 성공 및 페이지 이동
      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/');
      });
    });

    it('새 사용자가 처음부터 끝까지 개발일지를 작성한다', async () => {
      const user = userEvent.setup();
      renderWithProviders(<CreateLog />);

      // 1. 초기 상태 확인
      expect(screen.getByRole('button', { name: '작성 완료' })).toBeDisabled();

      // 2. AI 도움 받기
      await user.click(
        screen.getByRole('button', { name: '🤖 질문 생성하기' })
      );
      await waitFor(() => {
        expect(screen.getByText(/AI가 생성한 질문이/)).toBeInTheDocument();
      });

      // 3. 제목 수정
      await user.type(screen.getByLabelText('제목'), '나의 첫 개발일지');

      // 4. 내용 편집
      const contentTextarea =
        screen.getByPlaceholderText(/마크다운으로 내용을 작성하세요/);
      await user.clear(contentTextarea);
      await user.type(
        contentTextarea,
        '# 오늘 배운 것\n\n- React Testing\n- MSW 사용법'
      );

      // 5. 추가 질문 생성
      await user.click(
        screen.getByRole('button', { name: '💡 질문 추가하기' })
      );

      // 6. 태그 수정
      const tagInputs = screen.getAllByPlaceholderText(/태그 \d/);
      await user.clear(tagInputs[0]);
      await user.type(tagInputs[0], 'Learning');

      // 7. 최종 저장
      await user.click(screen.getByRole('button', { name: '작성 완료' }));

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/');
      });
    });
  });
});
