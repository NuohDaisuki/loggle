import ProjectFolders from '@/components/organisms/ProjectFolders';
import { useState, useMemo, useEffect } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '../components/SEO';
import { IoMdMenu } from 'react-icons/io';
import Calendar from '@/components/organisms/Calendar';
import DevLogList from '@/components/organisms/DevLogList';
import { Button } from '@/components/atoms/Button'; // 버튼 import 추가
import ConfirmModal from '@/components/organisms/ConfirmModal'; // 모달 import 추가
// import { exampleLogs as initialLogs } from '@/data/devlogs'; //리스트에 표시할 예시데이터
import { exampleProjects as initialProjects } from '@/data/projectData';
import type { ProjectData } from '@/data/projectData';
import { exampleCatPawStamps as initialCatPawStamps } from '@/data/catPawStamp';
import type { CatPawStamp } from '@/data/catPawStamp';
import axiosInstance from '@/lib/axios';
import type { DevLog } from '@/mocks/handler/devlogsHandler';
<<<<<<< HEAD
=======
import { useNavigate } from 'react-router-dom'; //페이지 이동 네비게이터
>>>>>>> b12550610f9690d3c960c914100f5ca50d6c2d70

const Home = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // 모달 상태 추가
  const [showCreateModal, setShowCreateModal] = useState(false); // 개발일지 생성 모달 상태 추가
  // const [showProjectModal, setShowProjectModal] = useState(false); // 프로젝트 생성 모달 상태 추가

  //devlog 목록 api
  const [logs, setLogs] = useState<DevLog[]>([]);
  const fetchDevLogs = async () => {
    try {
      const res = await axiosInstance.get('/devlogs');
      setLogs(res.data.devlogs ?? []);
    } catch (error) {
      console.error('개발일지 불러오기 실패:', error);
    }
  };

  useEffect(() => {
    fetchDevLogs();
  }, []);

  //devlog 목록 api
  const [logs, setLogs] = useState<DevLog[]>([]);
  const fetchDevLogs = async () => {
    try {
      const res = await axiosInstance.get('/devlogs');
      setLogs(res.data.devlogs ?? []);
    } catch (error) {
      console.error('개발일지 불러오기 실패:', error);
    }
  };

  useEffect(() => {
    fetchDevLogs();
  }, []);

  //즐겨찾기
  const handleToggleFavorite = (id: number) => {
    setLogs((prev) =>
      prev.map((log) =>
        log.id === id ? { ...log, isFavorite: !log.isFavorite } : log
      )
    );
  };
  // 페이지네이션
  const [page, setPage] = useState(1);
  const logsPerPage = 5;
  const pagedLogs = useMemo(() => {
    const startIdx = (page - 1) * logsPerPage;
    return logs.slice(startIdx, startIdx + logsPerPage);
  }, [logs, page]);
  const totalPages = Math.ceil(logs.length / logsPerPage);

  // 프로젝트 데이터
  const [projects] = useState<ProjectData[]>(initialProjects);

  // 고양이 발바닥 도장 데이터
  const [catPawStamps] = useState<CatPawStamp[]>(initialCatPawStamps);

  // 개발일지 생성 핸들러
  const handleCreateDevLog = () => {
    console.log('개발일지 생성 로직 구현 예정');
    // 여기에 실제 개발일지 생성 로직 추가
    if (typeof window !== 'undefined') {
      window.location.href = '/CreateLog';
    }
  };

  // // 프로젝트 생성 핸들러 추가
  // const handleCreateProject = () => {
  //   console.log('프로젝트 생성 로직 구현 예정');
  //   // 여기에 실제 프로젝트 생성 로직 추가
  //   if (typeof window !== 'undefined') {
  //     window.location.href = '/generate-project';
  //   }
  // };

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
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className='lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200'
                >
                  <IoMdMenu className='w-6 h-6 text-gray-600' />
                </button>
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
              <h2 className='text-lg font-medium text-gray-800 mb-4 flex items-center gap-2'>
                <div className='w-1 h-6 bg-stone-600 rounded-full'></div>
                프로젝트 폴더
                {/* 버튼 영역
                <Button
                  size='sm'
                  width='fit'
                  color='primary'
                  onClick={() => setShowProjectModal(true)} // 프로젝트 모달 열기
                  className='flex items-center gap-2 ml-auto'
                >
                  <span>+</span>
                  프로젝트 생성하기
                </Button> */}
                <Button
                  size='sm'
                  width='fit'
                  color='secondary'
                  onClick={() => navigate('/projects')}
                  className='flex items-center gap-2 ml-auto'
                >
                  전체 프로젝트 보기
                </Button>
              </h2>
              <ProjectFolders projects={projects} />
            </section>

            {/* 캘린더와 개발일지 섹션 */}
            <div className='grid grid-cols-1 xl:grid-cols-2 gap-6'>
              {/* 캘린더 섹션 */}
              <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
                <h2 className='text-lg font-medium text-gray-800 mb-4 flex items-center gap-2'>
                  <div className='w-1 h-6 bg-stone-600 rounded-full'></div>
                  일정 관리
                </h2>
                <div className='overflow-hidden rounded-xl'>
                  <Calendar
                    onDateSelect={function (_date: Date): void {
                      throw new Error('Function not implemented.');
                    }}
                    selectedDate={null}
                    data={null}
                    catPawStamps={catPawStamps}
                  />
                </div>
              </section>

              {/* 개발일지 섹션 */}
              <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
                <h2 className='text-lg font-medium text-gray-800 mb-4 flex items-center gap-2 w-full'>
                  <div className='w-1 h-6 bg-stone-600 rounded-full'></div>
                  최근 개발일지
                  {/* 버튼 영역 */}
                  <Button
                    size='sm'
                    width='fit'
                    color='primary'
                    onClick={() => setShowCreateModal(true)}
                    className='flex items-center gap-2 ml-auto'
                  >
                    <span>+</span>
                    개발일지 생성하기
                  </Button>
                </h2>
                <div className='space-y-4'>
                  <DevLogList
                    logs={pagedLogs}
                    onToggleFavorite={handleToggleFavorite}
                  />

                  {/* 페이지네이션 UI */}
                  {totalPages > 1 && (
                    <div className='flex justify-center items-center gap-2 pt-4 border-t border-gray-100'>
                      <button
                        onClick={() => setPage(Math.max(1, page - 1))}
                        disabled={page === 1}
                        className='px-3 py-2 text-sm font-medium text-gray-500 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200'
                        type='button'
                      >
                        이전
                      </button>

                      <div className='flex items-center gap-1'>
                        {Array.from(
                          { length: totalPages },
                          (_, i) => i + 1
                        ).map((num) => (
                          <button
                            key={num}
                            onClick={() => setPage(num)}
                            className={`w-8 h-8 text-sm font-medium rounded-lg transition-all duration-200 ${
                              num === page
                                ? 'bg-primary text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-100'
                            }`}
                            aria-current={num === page ? 'page' : undefined}
                            type='button'
                          >
                            {num}
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={() => setPage(Math.min(totalPages, page + 1))}
                        disabled={page === totalPages}
                        className='px-3 py-2 text-sm font-medium text-gray-500 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200'
                        type='button'
                      >
                        다음
                      </button>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
      {/* 개발일지 생성 확인 모달 */}
      <ConfirmModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onConfirm={handleCreateDevLog}
        title='개발일지 생성'
        message='새로운 개발일지를 생성하시겠습니까?'
        confirmText='생성하기'
        cancelText='취소'
        confirmColor='primary'
      />
      {/* 프로젝트 생성 확인 모달
      <ConfirmModal
        isOpen={showProjectModal}
        onClose={() => setShowProjectModal(false)}
        onConfirm={handleCreateProject}
        title='프로젝트 생성'
        message='새로운 프로젝트를 생성하시겠습니까?'
        confirmText='생성하기'
        cancelText='취소'
        confirmColor='primary'
      /> */}
    </>
  );
};

export default Home;
