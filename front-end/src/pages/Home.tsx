import ProjectFolders from '@/components/organisms/ProjectFolders';
import { useState, useMemo, useEffect } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '../components/SEO';
import { IoIosArrowBack, IoIosArrowForward, IoMdMenu } from 'react-icons/io';
import Calendar from '@/components/organisms/Calendar';
import DevLogList from '@/components/organisms/DevLogListProps';
import { Button } from '@/components/atoms/Button'; // 버튼 import 추가
import { userService } from '@/services/userService';
import { devlogService } from '@/services/devlogService';
import useStampStore from '@/store/useStampStore';
import useUserStore from '@/store/useUserStore';
import { useNavigate } from 'react-router-dom'; //페이지 이동 네비게이터
import { gitService } from '@/services/gitService';
import type { GitGetItem } from '@/types/git';
import ConfirmModal from '@/components/organisms/ConfirmModal';
import useDevlogStore from '@/store/useDevlogStore';
import LogoutButton from '@/components/atoms/LogoutButton';

const Home = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 개발일지 목록 상태
  const { devlogs, setDevlogs } = useDevlogStore();
  // 고양이 발바닥 도장 목록 상태
  const { stamps, setStamps } = useStampStore();
  // 사용자 정보 상태
  const { userInfo, setUserInfo } = useUserStore();
  const [isLogsLoading] = useState(false);
  const [logsError] = useState<string | null>(null);

  // Git 토큰 정보 상태
  type Provider = 'GitHub' | 'GitLab';
  interface AccessTokenItem { 
    id: number; 
    provider: Provider; 
    token: string 
  }
  const [, setTokens] = useState<AccessTokenItem[]>([]);
  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);

  const navigate = useNavigate();

  //개발일지 목록이 zustand에 없다면 개발일지 목록 조회 api 호출
  useEffect(() => {
    if (!devlogs || devlogs.length === 0) {
      devlogService.getDevlogs(
        (data) => {
          setDevlogs(data);
        },
        (error) => {
          console.error('개발일지 목록 조회 실패:', error);
        }
      );
    }
  }, []); // 의존성 배열을 빈 배열로 변경: 빈 배열로 변경하면 컴포넌트가 마운트될 때만 실행되도록 함

  //고양이 발바닥 도장 목록이 zustand에 없다면 고양이 발바닥 도장 목록 조회 api 호출
  useEffect(() => {
    if (!stamps || stamps.length === 0) {
      userService.stamp(
        (data) => {
          setStamps(data);
        },
        (error) => {
          console.error('고양이 발바닥 도장 목록 조회 실패:', error);
        }
      );
    }
  }, []); // 의존성 배열을 빈 배열로 변경

  // Git 토큰 정보 로드
  useEffect(() => {
    gitService.getGit(
      (data) => {
        const mapped: AccessTokenItem[] = data.map((g: GitGetItem) => ({
          id: g.tokenId,
          provider: g.type === 'GITHUB' ? 'GitHub' : 'GitLab',
          token: g.accessToken,
        }));
        setTokens(mapped);
        
        // 토큰이 없으면 모달 띄우기
        if (mapped.length === 0) {
          setIsTokenModalOpen(true);
        }
      },
      (error) => {
        console.error('Git 토큰 정보 조회 실패:', error);
        // 에러 발생 시에도 토큰이 없다고 간주하고 모달 띄우기
        setIsTokenModalOpen(true);
      }
    );
  }, []);

  // 사용자 정보 조회 : zustand에 없다면 사용자 정보 조회 api 호출
  useEffect(() => {
    if (!userInfo) {
      userService
        .getUser()
        .then((response) => {
          if (response && response.data) {
            setUserInfo(response.data);
          } else {
            console.error('사용자 정보 응답 구조가 올바르지 않습니다:', response);
          }
        })
        .catch((err) => {
          console.error('사용자 정보 조회 실패:', err);
          // 로그인이 필요한 경우 랜딩 페이지로 이동
          navigate('/landing');
        });
    }
  }, [userInfo, setUserInfo, navigate]);

  // 개발일지 선택 핸들러
  const handleDevLogSelect = (devlogId: number) => {
    console.log('개발일지 선택:', devlogId);
    navigate(`/devlogs/${devlogId}`);
  };

  // 페이지네이션
  const [page, setPage] = useState(1);
  const logsPerPage = 5; // 페이지당 5개씩 보여주도록 변경
  const pagedLogs = useMemo(() => {
    if (!devlogs || devlogs.length === 0) return [];
    
    // 최신순으로 정렬 (생성일 내림차순)
    const sortedDevlogs = [...devlogs].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    const startIdx = (page - 1) * logsPerPage;
    return sortedDevlogs.slice(startIdx, startIdx + logsPerPage);
  }, [devlogs, page]);
  const totalPages = Math.ceil((devlogs?.length || 0) / logsPerPage);

  // 토큰 등록 모달 확인 버튼 클릭 핸들러
  const handleTokenModalConfirm = () => {
    setIsTokenModalOpen(false);
    navigate('/my-page');
  };

  return (
    <>
      <SEO
        title='개발일지 홈 | Loggle'
        description='로글의 개발일지 홈입니다.'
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
          {/* 헤더 영역 */}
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
            {/* 프로젝트 폴더 섹션 */}
            <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
              <h2 className='text-lg font-medium text-gray-800 mb-4 flex items-center justify-between flex-wrap gap-2'>
                <div className='flex items-center gap-2'>
                  <div className='w-1 h-6 bg-stone-600 rounded-full'></div>
                  프로젝트 폴더
                </div>
                <Button
                  size='sm'
                  width='fit'
                  color='primary'
                  onClick={() => navigate('/projects')}
                >
                  전체 프로젝트 보기
                </Button>
              </h2>
              <ProjectFolders />
            </section>

            {/* 캘린더와 개발일지 섹션 */}
            <div className='grid grid-cols-1 xl:grid-cols-2 gap-6'>
              {/* 캘린더 섹션 */}
              <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
                <h2 className='text-lg font-medium text-gray-800 mb-4 flex items-center gap-2'>
                  <div className='w-1 h-6 bg-stone-600 rounded-full'></div>
                  개발일지 달력
                </h2>
                <div className='overflow-hidden rounded-xl'>
                  <Calendar
                    onDateSelect={() => {}}
                    selectedDate={null}
                    data={null}
                    catPawStamps={stamps}
                  />
                </div>
              </section>

              {/* 개발일지 섹션 */}
              <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
                <h2 className='text-lg font-medium text-gray-800 mb-4 flex items-center justify-between flex-wrap gap-2'>
                  <div className='flex items-center gap-2'>
                    <div className='w-1 h-6 bg-stone-600 rounded-full'></div>
                    최근 개발일지
                  </div>
                  <Button
                    size='sm'
                    color='primary'
                    width='fit'
                    onClick={() => navigate('/devlogs')}
                  >
                    전체 개발일지 보기
                  </Button>
                </h2>
                <div className='space-y-4'>
                  {isLogsLoading ? (
                    <div className='text-center py-8'>
                      <div className='text-gray-500'>개발일지 목록을 불러오는 중...</div>
                    </div>
                  ) : (
                    <DevLogList
                      logs={pagedLogs}
                      onSelect={handleDevLogSelect}
                    />
                  )}

                  {/* 페이지네이션 UI */}
                  {!isLogsLoading && !logsError && totalPages > 1 && (
                    <div className='flex justify-center items-center gap-2 pt-4 border-t border-gray-100'>
                      <Button
                        variant="pagination"
                        onClick={() => setPage(Math.max(1, page - 1))}
                        disabled={page === 1}
                      >
                        <IoIosArrowBack />
                      </Button>

                      <div className='flex items-center gap-1'>
                        {Array.from(
                          { length: totalPages },
                          (_, i) => i + 1
                        ).map((num) => (
                          <Button
                            key={num}
                            variant="pagination"
                            onClick={() => setPage(num)}
                            active={num === page}
                            className='w-8'
                          >
                            {num}
                          </Button>
                        ))}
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
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>

      {/* 토큰 등록 모달 */}
      <ConfirmModal
        isOpen={isTokenModalOpen}
        onClose={() => setIsTokenModalOpen(false)}
        onConfirm={handleTokenModalConfirm}
        title="Git 토큰 등록 필요"
        message="개발일지를 작성하기 위해서는 GitHub 또는 GitLab 액세스 토큰을 등록해야 합니다. 마이페이지에서 토큰을 등록해주세요."
        confirmText="마이페이지로 이동"
        cancelText="나중에"
      />
    </>
  );
};

export default Home;
