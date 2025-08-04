import { useState, useEffect } from 'react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoArrowBack } from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// CreateDevLog.tsx에서 mocking
import {
  mockGenerateAIContent,
  mockGenerateQuestion,
  mockSaveDevLog,
} from '@/mocks/api';

const CreateLog = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  // AI로 받은 데이터 상태
  const [tags, setTags] = useState<string[]>(['', '', '']);
  const [questions, setQuestions] = useState<string[]>([]);
  const [isLoadingAI, setIsLoadingAI] = useState(false);

  // 로딩 타입 상태 추가
  const [loadingType, setLoadingType] = useState<'initial' | 'additional'>(
    'initial'
  );
  const [isAIContentGenerated, setIsAIContentGenerated] = useState(false);

  // AI 요약/질문 생성 API 호출
  const generateAIContent = async () => {
    setIsLoadingAI(true);
    try {
      // // API 호출 예시 (실제 projectId는 동적으로 설정)
      // const response = await fetch('/api/v1/devlogs/ai-preview', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
      //   },
      //   body: JSON.stringify({
      //     projectId: 1, // 실제 프로젝트 ID
      //     prompt: '' // 선택적 프롬프트
      //   }),
      // });
      // const data = await response.json();
      //     if (data.message === "개발일지 생성 및 AI 요약/질문 완료") {
      //       setTags(data.data.tags || ['', '', '']);
      //       setQuestions(data.data.questions || []);
      //       setContent(data.data.summary || '');
      //     }
      //   } catch (error) {
      //     console.error('AI 생성 실패:', error);
      //   } finally {
      //     setIsLoadingAI(false);
      //   }
      // };

      // Mock 함수 호출로 교체----
      const data = await mockGenerateAIContent();

      if (data.message === '개발일지 생성 및 AI 요약/질문 완료') {
        // AI가 생성한 태그 설정
        setTags(data.data.tags || ['', '', '']);

        // AI가 생성한 질문들 설정
        setQuestions(data.data.questions || []);

        // 요약을 content에 기본값으로 설정
        setContent(data.data.summary || '');

        // AI 콘텐츠 생성 완료 표시
        setIsAIContentGenerated(true);
      }
    } catch (error) {
      console.error('AI 생성 실패:', error);
    } finally {
      setIsLoadingAI(false);
    }
  };
  //----

  // 질문들을 마크다운 끝에 자동 추가
  useEffect(() => {
    if (questions.length > 0 && questions.some((q) => q.trim() !== '')) {
      const questionsMarkdown =
        `\n\n## 🤔 생각해볼 질문들\n\n` +
        questions.map((q, i) => `${i + 1}. ${q}\n\n   *답변:* \n\n`).join('');

      setContent((prevContent) => {
        // 기존에 질문 섹션이 있다면 제거
        const contentWithoutQuestions = prevContent.replace(
          /\n\n## 🤔 생각해볼 질문들[\s\S]*$/,
          ''
        );
        return contentWithoutQuestions + questionsMarkdown;
      });
    }
  }, [questions]);

  // 추가 질문 생성
  const generateAdditionalQuestion = async () => {
    setLoadingType('additional');
    setIsLoadingAI(true);
    try {
      //   const response = await fetch('/api/v1/devlogs/questions', {
      //     method: 'POST',
      //     headers: {
      //       'Content-Type': 'application/json',
      //       'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
      //     },
      //     body: JSON.stringify({
      //       projectId: 1,
      //       prompt: '' // 선택적 프롬프트
      //     }),
      //   });

      //   const data = await response.json();

      //   if (data.message === "질문 생성 성공") {
      //     setQuestions(prev => [...prev, data.data.question]);
      //   }
      // } catch (error) {
      //   console.error('추가 질문 생성 실패:', error);finally {
      //     setIsLoadingQuestion(false); // 버튼 로딩 종료
      //   }
      // };

      // Mock 함수로 교체----
      const data = await mockGenerateQuestion();

      if (data.message === '질문 생성 성공') {
        setQuestions((prev) => [...prev, data.data.question]);
      }
    } catch (error) {
      console.error('추가 질문 생성 실패:', error);
    } finally {
      setIsLoadingAI(false);
    }
  };
  //----

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim()) return;

    const devLogData = {
      projectId: 1, // 실제 프로젝트 ID
      title,
      content,
      tags: tags.filter((tag) => tag.trim() !== '').slice(0, 3),
    };

    try {
      //   const response = await fetch('/api/v1/devlogs', {
      //     method: 'POST',
      //     headers: {
      //       'Content-Type': 'application/json',
      //       'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
      //     },
      //     body: JSON.stringify(devLogData),
      //   });

      //   const data = await response.json();

      //   if (data.message === "개발일지 저장 성공") {
      //     console.log('개발일지 생성 완료');
      //     navigate('/');
      //   }
      // } catch (error) {
      //   console.error('개발일지 저장 실패:', error);

      // Mock 함수로 교체---
      const data = await mockSaveDevLog(devLogData);

      if (data.message === '개발일지 저장 성공') {
        console.log('개발일지 생성 완료');
        navigate('/');
      }
    } catch (error) {
      console.error('개발일지 저장 실패:', error);
    }
  };
  //----

  const handleCancel = () => {
    if (title.trim() || content.trim()) {
      if (window.confirm('작성 중인 내용이 있습니다. 정말 나가시겠습니까?')) {
        navigate('/');
      }
    } else {
      navigate('/');
    }
  };

  const handleTagChange = (index: number, value: string) => {
    const newTags = [...tags];
    newTags[index] = value;
    setTags(newTags);
  };

  return (
    <>
      {isLoadingAI && <LoadingScreen type={loadingType} />}

      <SEO
        title='개발일지 작성 | Loggle'
        description='새로운 개발일지를 작성하세요.'
      />
      <div className='w-full min-h-screen flex flex-row bg-base-muted-30'>
        {/* 데스크톱 Sidebar */}
        <div className='hidden lg:block w-[14.875rem] shrink-0'>
          <Sidebar />
        </div>
        {/* 모바일 Sidebar */}
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        {/* 메인 컨텐츠 영역 */}
        <div className='flex-1 min-w-0 px-4 lg:px-8 py-6 overflow-y-auto'>
          {/* 모바일 메뉴 버튼 */}
          <button
            onClick={() => setIsSidebarOpen(true)}
            className='lg:hidden mb-2 p-2 hover:bg-base-muted-30 rounded-lg'
          >
            <IoMdMenu className='w-6 h-6 text-base-muted' />
          </button>

          {/* 헤더 */}
          <div className='bg-base-white rounded-xl p-6 mb-6 shadow-sm'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-4'>
                <button
                  onClick={handleCancel}
                  className='p-2 hover:bg-base-muted-30 rounded-lg transition-colors'
                >
                  <IoArrowBack className='w-5 h-5 text-base-muted' />
                </button>
                <div>
                  <h1 className='text-2xl font-bold text-base-foreground'>
                    개발일지 작성하기
                  </h1>
                  <p className='text-base-muted mt-1'>
                    오늘 학습한 내용과 개발 경험을 기록해보세요.
                  </p>
                </div>
              </div>
              <div className='flex items-center gap-3'>
                {/* 조건부 버튼 렌더링 */}
                {!isAIContentGenerated ? (
                  <Button
                    size='md'
                    color='primary'
                    onClick={generateAIContent}
                    disabled={isLoadingAI}
                  >
                    🤖 질문 생성하기
                  </Button>
                ) : (
                  <Button
                    size='md'
                    color='primary'
                    onClick={generateAdditionalQuestion}
                    disabled={isLoadingAI}
                  >
                    💡 질문 추가하기
                  </Button>
                )}
                <Button size='md' color='muted' onClick={handleCancel}>
                  취소
                </Button>
                <Button
                  size='md'
                  color='primary'
                  onClick={handleSubmit}
                  disabled={!title.trim() || !content.trim() || isLoadingAI}
                >
                  작성 완료
                </Button>
              </div>
            </div>
          </div>

          {/* 메인 콘텐츠 */}
          <div className='bg-base-white rounded-xl p-6 shadow-sm'>
            <div className='space-y-6'>
              {/* 제목 입력 */}
              <Input
                id='devlog-title'
                name='title'
                label='제목'
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder='개발일지 제목을 입력하세요'
                className='text-lg'
              />

              {/* 태그 입력칸 (3개) */}
              <div>
                <label className='block text-base font-medium text-base-foreground mb-3'>
                  태그 (최대 3개)
                </label>
                <div className='flex flex-wrap gap-3'>
                  {tags.map((tag, index) => (
                    <div key={index} className='flex-1 min-w-[200px]'>
                      <input
                        type='text'
                        value={tag}
                        onChange={(e) => handleTagChange(index, e.target.value)}
                        placeholder={`태그 ${index + 1}`}
                        maxLength={20}
                        className='w-full px-3 py-2 border border-base-muted rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary text-sm'
                      />
                    </div>
                  ))}
                </div>
                <p className='text-xs text-base-muted mt-2'>
                  예: React, TypeScript, 알고리즘 등 (각 태그는 20자 이내)
                </p>
              </div>

              {/* AI 질문 생성 버튼 */}
              {questions.length > 0 && (
                <div className='flex justify-between items-center p-3 bg-primary-bg rounded-lg'>
                  <span className='text-sm text-primary-dark'>
                    💡 AI가 생성한 질문이 마크다운에 추가되었습니다.
                  </span>
                </div>
              )}

              {/* 마크다운 에디터 + 프리뷰 */}
              <div>
                <label className='block text-base font-medium text-base-foreground mb-4'>
                  내용
                </label>

                <div className='grid grid-cols-1 xl:grid-cols-2 gap-6 min-h-[600px]'>
                  {/* 마크다운 입력창 */}
                  <div className='flex flex-col'>
                    <div className='flex items-center justify-between mb-3'>
                      <span className='text-sm font-medium text-base-foreground'>
                        마크다운 입력
                      </span>
                      <span className='text-xs text-base-muted'>
                        {content.length} 글자
                      </span>
                    </div>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="마크다운으로 내용을 작성하세요...

예시:
# 오늘 배운 것
- React Hook 사용법
- TypeScript 인터페이스

## 코드 예시
\`\`\`javascript
const example = 'Hello World';
\`\`\`

**중요한 내용**은 굵게 표시할 수 있습니다."
                      className='flex-1 w-full p-4 border border-base-muted rounded-lg resize-none outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary font-mono text-sm leading-relaxed'
                    />
                  </div>

                  {/* 프리뷰 */}
                  <div className='flex flex-col'>
                    <div className='flex items-center justify-between mb-3'>
                      <span className='text-sm font-medium text-base-foreground'>
                        미리보기
                      </span>
                      <span className='text-xs text-base-muted'>
                        실시간 렌더링
                      </span>
                    </div>
                    <div className='flex-1 border border-base-muted rounded-lg p-4 overflow-y-auto bg-base-muted-30'>
                      {content.trim() ? (
                        <div className='prose prose-sm max-w-none'>
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                              h1: ({ children }) => (
                                <h1 className='text-2xl font-bold text-base-foreground mb-4 border-b pb-2'>
                                  {children}
                                </h1>
                              ),
                              h2: ({ children }) => (
                                <h2 className='text-xl font-semibold text-base-foreground mb-3 mt-6'>
                                  {children}
                                </h2>
                              ),
                              h3: ({ children }) => (
                                <h3 className='text-lg font-medium text-base-foreground mb-2 mt-4'>
                                  {children}
                                </h3>
                              ),
                              p: ({ children }) => (
                                <p className='text-base-foreground mb-4 leading-relaxed'>
                                  {children}
                                </p>
                              ),
                              code: ({ inline, children, ...props }: any) =>
                                inline ? (
                                  <code className='bg-base-muted px-1.5 py-0.5 rounded text-sm font-mono text-base-foreground'>
                                    {children}
                                  </code>
                                ) : (
                                  <pre className='bg-base-black text-base-white p-4 rounded-lg overflow-x-auto mb-4'>
                                    <code className='font-mono text-sm'>
                                      {children}
                                    </code>
                                  </pre>
                                ),
                              ul: ({ children }) => (
                                <ul className='list-disc list-inside mb-4 space-y-1 text-base-foreground'>
                                  {children}
                                </ul>
                              ),
                              ol: ({ children }) => (
                                <ol className='list-decimal list-inside mb-4 space-y-1 text-base-foreground'>
                                  {children}
                                </ol>
                              ),
                              blockquote: ({ children }) => (
                                <blockquote className='border-l-4 border-base-muted pl-4 italic text-base-muted mb-4'>
                                  {children}
                                </blockquote>
                              ),
                              strong: ({ children }) => (
                                <strong className='font-semibold text-base-foreground'>
                                  {children}
                                </strong>
                              ),
                            }}
                          >
                            {content}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <div className='flex items-center justify-center h-full text-base-muted'>
                          <div className='text-center'>
                            <div className='text-4xl mb-2'>📝</div>
                            <p className='text-sm'>마크다운을 입력하면</p>
                            <p className='text-sm'>
                              실시간으로 미리보기가 표시됩니다
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 마크다운 도움말 */}
                <details className='mt-6'>
                  <summary className='cursor-pointer text-sm text-base-muted hover:text-base-foreground select-none'>
                    💡 마크다운 사용법 보기
                  </summary>
                  <div className='mt-3 p-4 bg-base-muted-30 rounded-lg text-xs text-base-foreground space-y-2'>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                      <div>
                        <p>
                          <code className='bg-base-white px-2 py-1 rounded'>
                            # 제목
                          </code>{' '}
                          → 큰 제목
                        </p>
                        <p>
                          <code className='bg-base-white px-2 py-1 rounded'>
                            ## 부제목
                          </code>{' '}
                          → 중간 제목
                        </p>
                        <p>
                          <code className='bg-base-white px-2 py-1 rounded'>
                            **굵은글씨**
                          </code>{' '}
                          → <strong>굵은 텍스트</strong>
                        </p>
                        <p>
                          <code className='bg-base-white px-2 py-1 rounded'>
                            *기울임*
                          </code>{' '}
                          → <em>기울임 텍스트</em>
                        </p>
                      </div>
                      <div>
                        <p>
                          <code className='bg-base-white px-2 py-1 rounded'>
                            `코드`
                          </code>{' '}
                          → 인라인 코드
                        </p>
                        <p>
                          <code className='bg-base-white px-2 py-1 rounded'>
                            - 목록
                          </code>{' '}
                          → 불순서 목록
                        </p>
                        <p>
                          <code className='bg-base-white px-2 py-1 rounded'>
                            1. 번호
                          </code>{' '}
                          → 순서 목록
                        </p>
                        <p>
                          <code className='bg-base-white px-2 py-1 rounded'>
                            &gt; 인용
                          </code>{' '}
                          → 인용구
                        </p>
                      </div>
                    </div>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CreateLog;
