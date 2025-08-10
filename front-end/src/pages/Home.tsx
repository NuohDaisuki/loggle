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
import type { DevlogsGetItem } from '@/types/devlog';
import useUserStore from '@/store/useUserStore';
// import useProjectStore from '@/store/useProjectStore';
import useStampStore from '@/store/useStampStore';
import { useNavigate } from 'react-router-dom'; //페이지 이동 네비게이터
// import { projectService } from '@/services/projectService';

const Home = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 사용자 정보 상태 
  const { userInfo, setUserInfo } = useUserStore();
  // 프로젝트 목록 상태
  // const { projects, setProjects } = useProjectStore();
  // 개발일지 목록 상태
  const [logs, setLogs] = useState<DevlogsGetItem[]>([]);
  // 고양이 발바닥 도장 목록 상태
  const { stamps, setStamps } = useStampStore();
  const [isLogsLoading] = useState(false);
  const [logsError] = useState<string | null>(null);

  //사용자 정보가 zustand에 없다면 사용자 조회 api 호출
  useEffect(() => {
    if (!userInfo) {
      userService
        .getUser()
        .then((data) => {
          setUserInfo(data);
        })
        .catch((err) => {
          console.error('사용자 정보 조회 실패:', err);
          // 여기선 이미 userService에서 로그인 리다이렉트 처리함
        });
    }
  }, [userInfo]);

  //개발일지 목록이 zustand에 없다면 개발일지 목록 조회 api 호출
  useEffect(() => {
    if (!logs) {
      devlogService.getDevlogs(
        (data) => {
          setLogs(data);
        },
        (error) => {
          console.error('개발일지 목록 조회 실패:', error);
        }
      );
    }
  }, [logs]);

  // //프로젝트 목록이 zustand에 없다면 프로젝트 목록 조회 api 호출
  // useEffect(() => {
  //   if (!projects) {
  //     projectService.getProjects(
  //       (data) => {
  //         setProjects(data);
  //       },
  //       (error) => {
  //         console.error('프로젝트 목록 조회 실패:', error);
  //       }
  //     );
  //   }
  // }, [projects]);

  //고양이 발바닥 도장 목록이 zustand에 없다면 고양이 발바닥 도장 목록 조회 api 호출
  useEffect(() => {
    if (!stamps) {
      userService.stamp(
        (data) => {
          setStamps(data);
        },
        (error) => {
          console.error('고양이 발바닥 도장 목록 조회 실패:', error);
        }
      );
    }
  }, [stamps]);

  // 즐겨찾기 토글
  const handleToggleFavorite = (devlogId: number) => {
    if (!logs || logs.length === 0) return;
    const log = logs.find(l => l.devlogId === devlogId);
    if (!log) return;

    if (log.isFavorite) {
      // 즐겨찾기 제거
      devlogService.deleteFavorite(
        devlogId,
        () => {
          console.log('즐겨찾기 제거 성공');
          setLogs(prev => 
            prev.map(l => 
              l.devlogId === devlogId ? { ...l, isFavorite: false } : l
            )
          );
        },
        (error) => {
          console.error('즐겨찾기 제거 실패:', error);
        }
      );
    } else {
      // 즐겨찾기 추가
      devlogService.postFavorite(
        { devlogId },
        () => {
          console.log('즐겨찾기 추가 성공');
          setLogs(prev => 
            prev.map(l => 
              l.devlogId === devlogId ? { ...l, isFavorite: true } : l
            )
          );
        },
        (error) => {
          console.error('즐겨찾기 추가 실패:', error);
        }
      );
    }
  };

  // 개발일지 선택 핸들러
  const handleDevLogSelect = (devlogId: number) => {
    console.log('개발일지 선택:', devlogId);
    navigate(`/devlogs/${devlogId}`);
  };

  // 페이지네이션
  const [page, setPage] = useState(1);
  const logsPerPage = 5; // 페이지당 5개씩 보여주도록 변경
  const pagedLogs = useMemo(() => {
    if (!logs || logs.length === 0) return [];
    const startIdx = (page - 1) * logsPerPage;
    return logs.slice(startIdx, startIdx + logsPerPage);
  }, [logs, page]);
  const totalPages = Math.ceil((logs?.length || 0) / logsPerPage);

  const navigate = useNavigate();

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
                      onToggleFavorite={handleToggleFavorite}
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
    </>
  );
};

export default Home;
