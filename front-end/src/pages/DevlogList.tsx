import { useState, useMemo, useEffect } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '../components/SEO';
import { IoIosArrowBack, IoIosArrowForward, IoMdMenu } from 'react-icons/io';
import DevlogTable from '@/components/organisms/DevlogTable';
import { SmallSearchInput } from '@/components/atoms/Input';
import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';
import ConfirmModal from '@/components/organisms/ConfirmModal';
import { devlogService } from '@/services/devlogService';
import { useNavigate } from 'react-router-dom';
import useDevlogStore from '@/store/useDevlogStore';
import LogoutButton from '@/components/atoms/LogoutButton';

const DevlogList = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // ✅ 개발일지 데이터
  const { devlogs, setDevlogs } = useDevlogStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ✅ 검색 상태
  const [searchTerm, setSearchTerm] = useState('');

  // ✅ 정렬 상태
  const [sortOrder, setSortOrder] = useState<'latest' | 'oldest'>('latest');

  // ✅ 필터 상태
  const [, setAvailableTags] = useState<string[]>([]);
  const [showFavoriteList, setShowFavoriteList] = useState(false);

  // ✅ 즐겨찾기 개수 표시용
  const favoriteCount = useMemo(() => {
    return (devlogs ?? []).filter(d => d.favorite).length;
  }, [devlogs]);

  //개발일지 목록이 zustand에 없다면 개발일지 목록 조회 api 호출
    useEffect(() => {
      if (!devlogs || devlogs.length === 0) {
        setIsLoading(true);
        setError(null);

        devlogService.getDevlogs(
          (data) => {
            console.log('개발일지 목록 로드 성공:', data);
            setDevlogs(data);
            // 사용 가능한 태그 추출
            const tags = new Set<string>();
            data.forEach(devlog => {
              devlog.tags.forEach(tag => tags.add(tag));
            });
            setAvailableTags(Array.from(tags).sort());
            setIsLoading(false);
          },
          (error) => {
            console.error('개발일지 목록 조회 실패:', error);
            setError('개발일지 목록을 불러오는데 실패했습니다.');
            setIsLoading(false);
          }
        );
      }
    }, []); // 의존성 배열을 빈 배열로 변경: 빈 배열로 변경하면 컴포넌트가 마운트될 때만 실행되도록 함

  // ✅ 검색 + 정렬 필터 적용
  const filteredDevlogs = useMemo(() => {
    if (!devlogs || !Array.isArray(devlogs)) return [];
    let result = devlogs;

    // 검색 필터 (제목 + 태그 기준)
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      result = result.filter((devlog) =>
        devlog.title.toLowerCase().includes(searchLower) ||
        devlog.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }

    // 즐겨찾기 필터
    if (showFavoriteList) {
      result = result.filter((devlog) => devlog.favorite);
    }

    // 정렬
    result = [...result].sort((a, b) => {
      const dateA = new Date(a.createdAt ?? 0).getTime();
      const dateB = new Date(b.createdAt ?? 0).getTime();
      return sortOrder === 'latest' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [devlogs, searchTerm, sortOrder, showFavoriteList]);

  // ✅ 페이지네이션
  const [page, setPage] = useState(1);
  const devlogsPerPage = 10; // 한 페이지 10개
  const totalPages = Math.ceil(filteredDevlogs.length / devlogsPerPage);

  const pagedDevlogs = useMemo(() => {
    const startIdx = (page - 1) * devlogsPerPage;
    return filteredDevlogs.slice(startIdx, startIdx + devlogsPerPage);
  }, [filteredDevlogs, page]);

  // 개발일지 생성 모달 상태
  const [showCreateModal, setShowCreateModal] = useState(false);

  // 개발일지 생성 핸들러
  const handleCreateDevlog = () => {
    navigate('/devlogs/create');
  };

  // 개발일지 선택 핸들러
  const handleSelectDevlog = (devlogId: number) => {
    navigate(`/devlogs/${devlogId}`);
  };

  // 즐겨찾기 토글 핸들러
  const handleToggleFavorite = (devlogId: number) => {
    if(devlogs.find(devlog => devlog.devlogId === devlogId)?.favorite) {
      devlogService.deleteFavorite(devlogId,
        () => {
          console.log('즐겨찾기 토글 성공');
        },
        (error) => {
          console.error('즐겨찾기 토글 실패:', error);
        }
      );
    } else {
      devlogService.postFavorite(devlogId,
        () => {
          console.log('즐겨찾기 토글 성공');
        },
        (error) => {
          console.error('즐겨찾기 토글 실패:', error);
        }
      );
    }
    console.log('즐겨찾기 토글:', devlogId);
  };

  return (
    <>
      <SEO
        title='개발일지 목록 | Loggle'
        description='로글의 전체 개발일지 목록 페이지입니다.'
      />
      <div className='w-full h-screen flex bg-gradient-to-br from-gray-50 to-gray-100'>
        {/* 데스크톱 Sidebar */}
        <div className='hidden lg:block w-[14.875rem] flex-shrink-0'>
          <Sidebar />
        </div>

        {/* 모바일 Sidebar */}
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* 메인 컨텐츠 영역 */}
        <div className='flex-1 flex flex-col min-w-0'>
          {/* 헤더 */}
          <div className='sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200/50 px-4 lg:px-8 py-4'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                {/* 모바일 메뉴 버튼 */}
                <Button
                  variant="icon"
                  onClick={() => setIsSidebarOpen(true)}
                  className='lg:hidden'
                >
                  <IoMdMenu className='w-6 h-6' />
                </Button>
                <h1 className='text-xl font-semibold text-gray-800 hidden sm:block'>
                  개발일지 대시보드
                </h1>
              </div>
              <div className='flex items-center gap-2'>
                <LogoutButton />
              </div>
            </div>
          </div>

          {/* 메인 콘텐츠 */}
          <div className='flex-1 overflow-y-auto px-4 lg:px-8 py-6 space-y-6'>
            <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
              {/* 타이틀 + 검색창 + 정렬 */}
              <div className='flex items-center justify-between mb-4 flex-wrap'>
                <h2 className='text-lg font-medium text-gray-800 flex items-center gap-2'>
                  <div className='w-1 h-6 bg-stone-600 rounded-full'></div>
                  개발일지 목록
                </h2>
                <div className='flex items-center gap-2 flex-wrap'>
                  {/* 즐겨찾기 버튼 (알약 스타일 + 카운트) */}
                  <Button
                    variant="toggle"
                    onClick={() => {
                      setShowFavoriteList((prev) => !prev);
                      setPage(1);
                    }}
                    active={showFavoriteList}
                    aria-pressed={showFavoriteList}
                    className="flex items-center gap-2"
                  >
                    <Icon
                      name={showFavoriteList ? 'starFilled' : 'star'}
                      size={16}
                      className={showFavoriteList ? 'text-white' : 'text-gray-500'}
                    />
                    <span className="text-sm font-medium">즐겨찾기</span>
                    {favoriteCount > 0 && (
                      <span
                        className={`ml-1 inline-flex items-center justify-center rounded-full px-2 h-5 text-xs font-semibold
                          ${showFavoriteList ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'}`}
                      >
                        {favoriteCount}
                      </span>
                    )}
                  </Button>
                  {/* ✅ 정렬 토글 */}
                  <div className='flex rounded-full bg-gray-100 p-1 text-sm font-medium'>
                    <Button
                      variant="toggle"
                      onClick={() => {
                        setSortOrder('latest');
                        setPage(1);
                      }}
                      active={sortOrder === 'latest'}
                    >
                      최신순
                    </Button>
                    <Button
                      variant="toggle"
                      onClick={() => {
                        setSortOrder('oldest');
                        setPage(1);
                      }}
                      active={sortOrder === 'oldest'}
                    >
                      오래된 순
                    </Button>
                  </div>

                  {/* ✅ 검색창 */}
                  <div className='w-full sm:w-64'>
                    <SmallSearchInput
                      id='devlog-search'
                      name='devlog-search'
                      placeholder='제목 또는 태그로 검색'
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setPage(1);
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* ✅ 개발일지 목록 */}
              {isLoading ? (
                <div className='flex justify-center items-center h-32'>
                  <div className='text-gray-500'>개발일지 목록을 불러오는 중...</div>
                </div>
              ) : error ? (
                <div className='flex justify-center items-center h-32'>
                  <div className='text-red-500'>{error}</div>
                </div>
              ) : (
                <div className='bg-white rounded-xl p-5 shadow-lg'>
                  <DevlogTable 
                    logs={pagedDevlogs}
                    onSelect={handleSelectDevlog}
                    onToggleFavorite={handleToggleFavorite}
                  />
                </div>
              )}

              {/* ✅ 페이지네이션 + 생성 버튼 */}
              <div className='pt-4 border-t border-gray-100 space-y-4'>
                {/* 페이지네이션 */}
                {totalPages > 1 && (
                  <div className='flex justify-center items-center gap-2'>
                    <Button
                      variant="pagination"
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                    >
                      <IoIosArrowBack />
                    </Button>

                    <div className='flex items-center gap-1'>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (num) => (
                          <Button
                            key={num}
                            variant="pagination"
                            onClick={() => setPage(num)}
                            active={num === page}
                            className='w-8'
                          >
                            {num}
                          </Button>
                        )
                      )}
                    </div>

                    <Button
                      variant="pagination"
                      onClick={() => setPage(Math.min(totalPages, page + 1))}
                      disabled={page === totalPages}
                    >
                      <IoIosArrowForward />
                    </Button>
                  </div>
                )}

                {/* 개발일지 생성 버튼 */}
                <div className='flex justify-center sm:justify-end'>
                  <Button
                    size='sm'
                    width='fit'
                    color='primary'
                    onClick={() => setShowCreateModal(true)}
                    className='flex items-center gap-2'
                  >
                    <span>+</span>
                    개발일지 작성하기
                  </Button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
      <ConfirmModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onConfirm={handleCreateDevlog}
        title='개발일지 작성'
        message='새로운 개발일지를 작성하시겠습니까?'
        confirmText='작성하기'
        cancelText='취소'
        confirmColor='primary'
      />
    </>
  );
};

export default DevlogList; 