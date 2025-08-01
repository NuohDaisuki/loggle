// pages/CreateDevLog.tsx
import React, { useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoArrowBack } from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const CreateDevLog = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const handleSubmit = () => {
    if (!title.trim() || !content.trim()) return;

    // 실제 API 호출 로직
    console.log('개발일지 생성:', { title, content });

    // 성공 후 홈으로 이동
    navigate('/');
  };

  const handleCancel = () => {
    // 작성 중인 내용이 있으면 확인 후 이동
    if (title.trim() || content.trim()) {
      if (window.confirm('작성 중인 내용이 있습니다. 정말 나가시겠습니까?')) {
        navigate('/');
      }
    } else {
      navigate('/');
    }
  };

  return (
    <>
      <SEO
        title='개발일지 작성 | Loggle'
        description='새로운 개발일지를 작성하세요.'
      />
      <div className='w-full min-h-screen flex flex-row bg-[#F4F4F4]'>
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
            className='lg:hidden mb-2 p-2 hover:bg-gray-100 rounded-lg'
          >
            <IoMdMenu className='w-6 h-6 text-gray-600' />
          </button>

          {/* 헤더 */}
          <div className='bg-white rounded-xl p-6 mb-6 shadow-sm'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-4'>
                <button
                  onClick={handleCancel}
                  className='p-2 hover:bg-gray-100 rounded-lg transition-colors'
                >
                  <IoArrowBack className='w-5 h-5 text-gray-600' />
                </button>
                <div>
                  <h1 className='text-2xl font-bold text-gray-900'>
                    개발일지 작성하기
                  </h1>
                  <p className='text-gray-600 mt-1'>
                    오늘 학습한 내용과 개발 경험을 기록해보세요.
                  </p>
                </div>
              </div>
              <div className='flex items-center gap-3'>
                <Button size='md' color='muted' onClick={handleCancel}>
                  취소
                </Button>
                <Button
                  size='md'
                  color='primary'
                  onClick={handleSubmit}
                  disabled={!title.trim() || !content.trim()}
                >
                  작성 완료
                </Button>
              </div>
            </div>
          </div>

          {/* 메인 콘텐츠 */}
          <div className='bg-white rounded-xl p-6 shadow-sm'>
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

              {/* 마크다운 에디터 + 프리뷰 */}
              <div>
                <label className='block text-base font-medium text-gray-900 mb-4'>
                  내용
                </label>

                <div className='grid grid-cols-1 xl:grid-cols-2 gap-6 min-h-[600px]'>
                  {/* 마크다운 입력창 */}
                  <div className='flex flex-col'>
                    <div className='flex items-center justify-between mb-3'>
                      <span className='text-sm font-medium text-gray-700'>
                        마크다운 입력
                      </span>
                      <span className='text-xs text-gray-500'>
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
                      className='flex-1 w-full p-4 border border-gray-300 rounded-lg resize-none outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-mono text-sm leading-relaxed'
                    />
                  </div>

                  {/* 프리뷰 */}
                  <div className='flex flex-col'>
                    <div className='flex items-center justify-between mb-3'>
                      <span className='text-sm font-medium text-gray-700'>
                        미리보기
                      </span>
                      <span className='text-xs text-gray-500'>
                        실시간 렌더링
                      </span>
                    </div>
                    <div className='flex-1 border border-gray-300 rounded-lg p-4 overflow-y-auto bg-gray-50'>
                      {content.trim() ? (
                        <div className='prose prose-sm max-w-none'>
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                              h1: ({ children }) => (
                                <h1 className='text-2xl font-bold text-gray-900 mb-4 border-b pb-2'>
                                  {children}
                                </h1>
                              ),
                              h2: ({ children }) => (
                                <h2 className='text-xl font-semibold text-gray-800 mb-3 mt-6'>
                                  {children}
                                </h2>
                              ),
                              h3: ({ children }) => (
                                <h3 className='text-lg font-medium text-gray-800 mb-2 mt-4'>
                                  {children}
                                </h3>
                              ),
                              p: ({ children }) => (
                                <p className='text-gray-700 mb-4 leading-relaxed'>
                                  {children}
                                </p>
                              ),
                              code: ({ inline, children, ...props }: any) =>
                                inline ? (
                                  <code className='bg-gray-200 px-1.5 py-0.5 rounded text-sm font-mono text-gray-800'>
                                    {children}
                                  </code>
                                ) : (
                                  <pre className='bg-gray-800 text-gray-100 p-4 rounded-lg overflow-x-auto mb-4'>
                                    <code className='font-mono text-sm'>
                                      {children}
                                    </code>
                                  </pre>
                                ),
                              ul: ({ children }) => (
                                <ul className='list-disc list-inside mb-4 space-y-1 text-gray-700'>
                                  {children}
                                </ul>
                              ),
                              ol: ({ children }) => (
                                <ol className='list-decimal list-inside mb-4 space-y-1 text-gray-700'>
                                  {children}
                                </ol>
                              ),
                              blockquote: ({ children }) => (
                                <blockquote className='border-l-4 border-gray-300 pl-4 italic text-gray-600 mb-4'>
                                  {children}
                                </blockquote>
                              ),
                              strong: ({ children }) => (
                                <strong className='font-semibold text-gray-900'>
                                  {children}
                                </strong>
                              ),
                            }}
                          >
                            {content}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <div className='flex items-center justify-center h-full text-gray-400'>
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
                  <summary className='cursor-pointer text-sm text-gray-600 hover:text-gray-800 select-none'>
                    💡 마크다운 사용법 보기
                  </summary>
                  <div className='mt-3 p-4 bg-gray-50 rounded-lg text-xs text-gray-700 space-y-2'>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                      <div>
                        <p>
                          <code className='bg-white px-2 py-1 rounded'>
                            # 제목
                          </code>{' '}
                          → 큰 제목
                        </p>
                        <p>
                          <code className='bg-white px-2 py-1 rounded'>
                            ## 부제목
                          </code>{' '}
                          → 중간 제목
                        </p>
                        <p>
                          <code className='bg-white px-2 py-1 rounded'>
                            **굵은글씨**
                          </code>{' '}
                          → <strong>굵은 텍스트</strong>
                        </p>
                        <p>
                          <code className='bg-white px-2 py-1 rounded'>
                            *기울임*
                          </code>{' '}
                          → <em>기울임 텍스트</em>
                        </p>
                      </div>
                      <div>
                        <p>
                          <code className='bg-white px-2 py-1 rounded'>
                            `코드`
                          </code>{' '}
                          → 인라인 코드
                        </p>
                        <p>
                          <code className='bg-white px-2 py-1 rounded'>
                            - 목록
                          </code>{' '}
                          → 불순서 목록
                        </p>
                        <p>
                          <code className='bg-white px-2 py-1 rounded'>
                            1. 번호
                          </code>{' '}
                          → 순서 목록
                        </p>
                        <p>
                          <code className='bg-white px-2 py-1 rounded'>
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

export default CreateDevLog;
