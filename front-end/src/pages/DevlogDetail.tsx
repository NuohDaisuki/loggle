import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import ConfirmModal from '@/components/organisms/ConfirmModal';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { toast } from 'react-toastify';
import { devlogService } from '@/services/devlogService';
import useDevlogStore from '@/store/useDevlogStore';
import { userService } from '@/services/userService';
import useStampStore from '@/store/useStampStore';

const DevlogDetail = () => {
  const navigate = useNavigate();
  const { devlogId: devlogIdParam } = useParams<{ devlogId: string }>();
  const devlogId = useMemo(() => {
    if (!devlogIdParam) return NaN;
    return parseInt(devlogIdParam, 10);
  }, [devlogIdParam]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const { devlogDetail, setDevlogDetail } = useDevlogStore();

  // 날짜 포맷 함수
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const yyyy = d.getFullYear();
    const mm = (d.getMonth() + 1).toString().padStart(2, '0');
    const dd = d.getDate().toString().padStart(2, '0');
    return `${yyyy}.${mm}.${dd}`;
  };

  // 개발일지 상세 조회
  useEffect(() => {
    const fetchDevlogDetail = async () => {
      if (!devlogId || Number.isNaN(devlogId)) {
        navigate('/');
        return;
      }

      try {
        setLoading(true);

        //실제 API 호출
        await devlogService.getDevlogDetail(
          devlogId,
          (data) => {
            console.log('개발일지 조회 성공:', data);
            const rawFavorite: unknown = (data as any).favorite;
            const normalizedFavorite =
              rawFavorite === true ||
              rawFavorite === 'true' ||
              rawFavorite === 1 ||
              rawFavorite === '1';

            setDevlogDetail({ ...data, favorite: normalizedFavorite });
          },
          (error) => {
            console.error('개발일지 조회 실패:', error);
          }
        );
      } catch (error) {
        // console.error('개발일지 조회 실패:', error);
        toast.error('개발일지를 불러오는데 실패했습니다.');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    fetchDevlogDetail();
  }, [devlogId, navigate]);

  let toggling = false;

  // 즐겨찾기 토글
  const handleToggleFavorite = async () => {
    if (!devlogDetail || toggling) return;

    toggling = true;
    const id = devlogDetail.devlogId;
    const willFavorite = !devlogDetail.favorite;

    // 이전 스냅샷 저장 (실패 시 롤백 용)
    const prevDetail = useDevlogStore.getState().devlogDetail;
    const prevList = useDevlogStore.getState().devlogs;

    // 낙관적 업데이트
    setDevlogDetail({ ...devlogDetail, favorite: willFavorite });
    {
      const state = useDevlogStore.getState();
      const nextList = state.devlogs.map((d) =>
        d.devlogId === id ? { ...d, favorite: willFavorite } : d
      );
      state.setDevlogs(nextList);
    }

    if (willFavorite) {
      devlogService.postFavorite(
        id,
        () => {
          toast.success('즐겨찾기에 추가되었습니다.');
          toggling = false;
        },
        () => {
          // 실패 시 롤백
          if (prevDetail) setDevlogDetail(prevDetail);
          useDevlogStore.getState().setDevlogs(prevList);
          toast.error('즐겨찾기 추가에 실패했습니다.');
          toggling = false;
        }
      );
    } else {
      devlogService.deleteFavorite(
        id,
        () => {
          toast.success('즐겨찾기에서 제거되었습니다.');
          toggling = false;
        },
        () => {
          // 실패 시 롤백
          if (prevDetail) setDevlogDetail(prevDetail);
          useDevlogStore.getState().setDevlogs(prevList);
          toast.error('즐겨찾기 제거에 실패했습니다.');
          toggling = false;
        }
      );
    }
  };

  // 개발일지 삭제
  const handleDelete = async () => {
    if (!devlogDetail) return;

    // 모달 열기
    setIsDeleteModalOpen(true);
  };

  // 실제 삭제 처리 함수
  const handleConfirmDelete = async () => {
    if (!devlogDetail) return;

    try {
      // 실제 API 호출
      await devlogService.deleteDevlog(
        devlogDetail.devlogId,
        () => {
          // 성공 시 상태 정리
          const { devlogs, setDevlogs } = useDevlogStore.getState();

          // devlogs 목록에서 삭제된 항목 제거
          const updatedDevlogs = devlogs.filter(
            (d) => d.devlogId !== devlogDetail.devlogId
          );
          setDevlogs(updatedDevlogs);

          // 발도장 목록도 즉시 갱신
          userService.stamp(
            (newStamps) => {
              useStampStore.getState().setStamps(newStamps);
            },
            (error) => {
              console.error('발도장 목록 갱신 실패:', error);
            }
          );

          toast.success('개발일지가 삭제되었습니다.');

          // 홈으로 이동
          navigate(-1);
        },
        (error) => {
          console.error('개발일지 삭제 실패:', error);
          toast.error('개발일지 삭제에 실패했습니다.');
        }
      );
    } catch (error) {
      console.error('개발일지 삭제 실패:', error);
      toast.error('개발일지 삭제에 실패했습니다.');
    }
  };

  // 로딩 중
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

  // 데이터 없음
  if (!devlogDetail) {
    return (
      <div className='w-full min-h-screen flex items-center justify-center bg-base-muted-30'>
        <div className='text-center'>
          <div className='text-2xl mb-2'>❌</div>
          <p className='text-base-muted'>개발일지를 찾을 수 없습니다.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEO
        title={`${devlogDetail.title} | Loggle`}
        description='로글의 개발일지 상세정보 페이지입니다.'
      />

      <div className='w-full h-screen flex flex-row bg-base-muted-30'>
        {/* Sidebar */}
        <div className='hidden lg:block w-[14.875rem] shrink-0 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto'>
          <Sidebar />
        </div>
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* 메인 컨텐츠 */}
        <div className='flex-1 min-w-0 px-4 lg:px-8 py-6 h-screen overflow-y-auto'>
          {/* 모바일 메뉴 버튼 */}
          <Button
            variant='icon'
            onClick={() => setIsSidebarOpen(true)}
            className='lg:hidden mb-2'
          >
            <IoMdMenu className='w-6 h-6' />
          </Button>

          {/* 헤더 */}
          <div className='bg-base-white rounded-xl p-6 mb-6 shadow-sm'>
            <div className='flex items-center justify-between mb-4'>
              <div>
                <h1 className='text-2xl font-bold text-base-foreground mb-2'>
                  {devlogDetail.devlogProjectTitle}
                </h1>
                <p className='text-base-muted'>
                  {formatDate(devlogDetail.createdAt)} 개발일지
                </p>
              </div>
              <button
                onClick={handleToggleFavorite}
                className='p-2 hover:bg-base-muted-30 rounded-lg transition-colors group relative'
                title={
                  devlogDetail.favorite ? '즐겨찾기 해제' : '즐겨찾기 추가'
                }
              >
                <Icon
                  name={devlogDetail.favorite ? 'starFilled' : 'star'}
                  size={24}
                  className={
                    devlogDetail.favorite ? 'text-primary' : 'text-base-muted'
                  }
                />
                {/* 커스텀 툴팁 */}
                <div className='absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10'>
                  {devlogDetail.favorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
                </div>
              </button>
            </div>

            <h2 className='text-xl font-semibold text-base-foreground mb-3'>
              {devlogDetail.title}
            </h2>

            {/* 태그 */}
            <div className='flex flex-wrap gap-2'>
              {devlogDetail.tags.map((tag, index) => (
                <span
                  key={index}
                  className='px-3 py-1 bg-base-muted-30 text-base-foreground border border-base-muted text-sm rounded-full'
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* 내용 */}
          <div className='bg-base-white rounded-xl p-6 mb-6 shadow-sm'>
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
                        <code className='font-mono text-sm'>{children}</code>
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
                {devlogDetail.content}
              </ReactMarkdown>
            </div>
          </div>

          {/* 버튼 영역 */}
          <div className='flex justify-center gap-3'>
            <Button
              size='md'
              color='secondary'
              onClick={() => (window.location.href = '/devlogs')}
            >
              목록
            </Button>
            <Button
              size='md'
              color='primary'
              onClick={() =>
                navigate(`/devlogs/${devlogDetail.devlogId}/modify`)
              }
            >
              수정
            </Button>
            <Button size='md' color='secondary' onClick={handleDelete}>
              삭제
            </Button>
          </div>
        </div>
      </div>

      {/* 삭제 확인 모달 */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title='개발일지 삭제'
        message='개발일지를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.'
        confirmText='삭제'
        cancelText='취소'
        confirmColor='secondary'
      />
    </>
  );
};

export default DevlogDetail;
