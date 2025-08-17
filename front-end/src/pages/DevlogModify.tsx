import { useState, useEffect } from 'react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoArrowBack, IoClose } from 'react-icons/io5';
import { useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { toast } from 'react-toastify';
import ConfirmModal from '@/components/organisms/ConfirmModal';

// API 서비스 import
import { devlogService } from '@/services/devlogService';
// import type { DevlogDetailGetItem } from '@/types/devlog';

const DevlogModify  = () => {
  const navigate = useNavigate();
  const { devlogId } = useParams<{ devlogId: string }>();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // 개발일지 데이터
  const [projectName, setProjectName] = useState('');
  const [createdAt, setCreatedAt] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');

  // 확인 모달 상태
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // 날짜 포맷 함수 (ex: '2023-07-30' -> '2023.07.30')
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return ''; // invalid date 처리
    const yyyy = d.getFullYear();
    const mm = (d.getMonth() + 1).toString().padStart(2, '0');
    const dd = d.getDate().toString().padStart(2, '0');
    return `${yyyy}.${mm}.${dd}`;
  };

  // 기존 개발일지 데이터 불러오기
  useEffect(() => {
    const fetchDevlogDetail = async () => {
      if (!devlogId) {
        navigate('/devlogs');
        return;
      }

      try {
        setLoading(true);
        
        // MSW를 통한 API 호출
        devlogService.getDevlogDetail(
          Number(devlogId),
          (data) => {
            console.log('개발일지 조회 성공:', data);
            setProjectName(data.devlogProjectTitle);
            setCreatedAt(data.createdAt);
            setTitle(data.title);
            setContent(data.content);

            // 태그는 무제한, 공백 제거 및 비어있는 값 제거
            const normalizedTags = (data.tags || [])
              .map((t) => (typeof t === 'string' ? t.trim() : ''))
              .filter((t) => t);
            setTags(normalizedTags);
            setLoading(false);
          },
          (error) => {
            console.error('개발일지 조회 실패:', error);
            toast.error('개발일지를 불러오는데 실패했습니다.');
            navigate('/');
            setLoading(false);
          }
        );
      } catch (error) {
        console.error('개발일지 조회 실패:', error);
        toast.error('개발일지를 불러오는데 실패했습니다.');
        navigate('/');
        setLoading(false);
      }
    };

    fetchDevlogDetail();
  }, [devlogId, navigate]);

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim()) {
      toast.info('제목과 내용을 입력해주세요.');
      return;
    }

    const updateData = {
      title: title.trim(),
      content: content.trim(),
      tags: tags.filter((tag) => tag.trim() !== ''),
    };

    try {
      // MSW를 통한 API 호출
      devlogService.putDevlog(
        updateData,
        Number(devlogId),
        () => {
          toast.success('개발일지가 성공적으로 수정되었습니다.');
          navigate(`/devlogs/${devlogId}`);
        },
        (error) => {
          console.error('개발일지 수정 실패:', error);
          toast.error('개발일지 수정에 실패했습니다.');
        }
      );
    } catch (error) {
      console.error('개발일지 수정 실패:', error);
      toast.error('개발일지 수정에 실패했습니다.');
    }
  };

  const handleCancel = () => {
    setConfirmModal({
      isOpen: true,
      title: '수정 취소',
      message: '수정을 취소하시겠습니까? 변경사항이 저장되지 않습니다.',
      onConfirm: () => {
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        navigate(-1);
      },
    });
  };


  // 로딩 중일 때
  if (loading) {
    return (
      <div className='w-full min-h-screen flex items-center justify-center bg-base-muted-30'>
        <div className='text-center'>
          <div className='text-2xl mb-2'>📄</div>
          <p className='text-base-muted'>개발일지를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title="수정 취소"
        message={confirmModal.message}
        confirmText="나가기"
        cancelText="계속 수정"
        confirmColor="primary"
      />
      <SEO
        title='개발일지 수정 | Loggle'
        description='작성된 개발일지를 수정하세요.'
      />
      <div className='w-full h-screen flex flex-row bg-base-muted-30'>
        {/* 데스크톱 Sidebar */}
        <div className='hidden lg:block w-[14.875rem] shrink-0 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto'>
          <Sidebar />
        </div>
        {/* 모바일 Sidebar */}
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        {/* 메인 컨텐츠 영역 */}
        <div className='flex-1 min-w-0 px-4 lg:px-8 py-6 h-screen overflow-y-auto'>
          {/* 모바일 메뉴 버튼 */}
          <Button
            variant="icon"
            onClick={() => setIsSidebarOpen(true)}
            className='lg:hidden mb-2'
          >
            <IoMdMenu className='w-6 h-6' />
          </Button>

          {/* 헤더 */}
          <div className='sticky top-0 z-10 bg-base-white rounded-xl p-6 mb-6 shadow-sm'>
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
                    {projectName}
                  </h1>
                  <p className='text-base-muted mt-1'>
                    {formatDate(createdAt)} 개발일지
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
                  disabled={!title?.trim() || !content?.trim()}
                >
                  수정 완료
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

              {/* 태그 입력칸 (무제한 추가/삭제) */}
              <div>
                <label className='block text-base font-medium text-base-foreground mb-3'>
                  태그
                </label>

                {/* 태그 칩 */}
                <div className='flex flex-wrap gap-2 mb-3'>
                  {tags.length === 0 ? (
                    <span className='text-sm text-base-muted'>태그가 없습니다. 아래 입력창에 태그를 추가하세요.</span>
                  ) : (
                    tags.map((tag, index) => (
                      <span
                        key={`${tag}-${index}`}
                        className='inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-base-muted-30 text-base-foreground border border-base-muted text-xs'
                      >
                        #{tag}
                        <button
                          type='button'
                          aria-label={`${tag} 태그 삭제`}
                          className='ml-1 hover:opacity-80'
                          onClick={() => {
                            setTags((prev) => prev.filter((_, i) => i !== index));
                          }}
                        >
                          <IoClose className='w-3.5 h-3.5' />
                        </button>
                      </span>
                    ))
                  )}
                </div>

                {/* 태그 추가 입력 */}
                <div className='flex items-center gap-2'>
                  <input
                    type='text'
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const value = newTag.trim();
                        if (!value) return;
                        if (value.length > 20) {
                          toast.info('태그는 20자 이내로 입력해주세요');
                          return;
                        }
                        if (tags.includes(value)) {
                          toast.info('이미 추가된 태그입니다');
                          return;
                        }
                        setTags((prev) => [...prev, value]);
                        setNewTag('');
                      }
                    }}
                    placeholder='태그를 입력하고 Enter를 눌러 추가'
                    aria-label='새 태그 입력'
                    maxLength={50}
                    className='flex-1 px-3 py-2 border border-base-muted rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary text-sm'
                  />
                  <Button
                    size='sm'
                    color='primary'
                    onClick={() => {
                      const value = newTag.trim();
                      if (!value) return;
                      if (value.length > 20) {
                        toast.info('태그는 20자 이내로 입력해주세요');
                        return;
                      }
                      if (tags.includes(value)) {
                        toast.info('이미 추가된 태그입니다');
                        return;
                      }
                      setTags((prev) => [...prev, value]);
                      setNewTag('');
                    }}
                  >
                    추가
                  </Button>
                </div>
              </div>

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
                        {content?.length ?? 0} 글자
                      </span>
                    </div>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder='개발일지 내용을 마크다운으로 작성하세요'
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
                      {content?.trim() ? (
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
                              code: ({ inline, children }: any) =>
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

export default DevlogModify;
