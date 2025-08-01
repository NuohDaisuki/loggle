import ProjectFolders from '@/components/organisms/ProjectFolders';
import { useState, useMemo } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '../components/SEO';
import { IoMdMenu } from 'react-icons/io';
import Calendar from '@/components/organisms/Calendar';
import DevLogList from '@/components/organisms/DevLogList';
import { Button } from '@/components/atoms/Button'; // 버튼 import 추가
import ConfirmModal from '@/components/organisms/ConfirmModal'; // 모달 import 추가
import { exampleLogs as initialLogs } from '@/data/devlogs'; //리스트에 표시할 예시데이터

const Home = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // 모달 상태 추가
  const [showCreateModal, setShowCreateModal] = useState(false);
  //즐겨찾기
  const [logs, setLogs] = useState(initialLogs);
  const handleToggleFavorite = (id: number) => {
    setLogs((prev) =>
      prev.map((log) =>
        log.id === id ? { ...log, isFavorite: !log.isFavorite } : log
      )
    );
  };
  // 페이지네이션
  const [page, setPage] = useState(1);
  const logsPerPage = 10;
  const pagedLogs = useMemo(() => {
    const startIdx = (page - 1) * logsPerPage;
    return logs.slice(startIdx, startIdx + logsPerPage);
  }, [logs, page]);
  const totalPages = Math.ceil(logs.length / logsPerPage);

  // 개발일지 생성 핸들러
  const handleCreateDevLog = () => {
    console.log('개발일지 생성 로직 구현 예정');
    // 여기에 실제 개발일지 생성 로직 추가
    if (typeof window !== 'undefined') {
      window.location.href = '/CreateDevLog';
    }
  };

  return (
    <>
      <SEO title='마이페이지 | Loggle' description='로글의 마이페이지입니다.' />
      <div className='w-full h-screen flex flex-row bg-[#F4F4F4]'>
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
          <h1>
            {/* 개발일지 섹션 - 가로 배치 */}
            <div className='flex items-start gap-4 mt-8'>
              홈페이지
              {/* 버튼 영역 */}
              <div className='flex-shrink-0'>
                <Button
                  size='sm'
                  width='fit'
                  color='primary'
                  onClick={() => setShowCreateModal(true)}
                  className='flex items-center gap-2'
                >
                  <span>+</span>
                  개발일지 생성하기
                </Button>
              </div>
            </div>
          </h1>
          <ProjectFolders />
          <div className='flex flex-col xl:flex-row gap-[1rem] w-full'>
            <Calendar
              onDateSelect={function (date: Date): void {
                throw new Error('Function not implemented.');
              }}
              selectedDate={null}
              dutyData={null}
            />
            <Calendar
              onDateSelect={function (date: Date): void {
                throw new Error('Function not implemented.');
              }}
              selectedDate={null}
              dutyData={null}
            />
            {/* <DevlogList /> */}
          </div>
          <div>
            <DevLogList
              logs={pagedLogs /* 개발일지 데이터 배열 넣기 */}
              onToggleFavorite={handleToggleFavorite}
            />
            {/* 페이지네이션 UI */}
            <div className='flex justify-center space-x-2 mt-4'>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (num) => (
                  <button
                    key={num}
                    onClick={() => setPage(num)}
                    className={`px-3 py-1 rounded ${
                      num === page ? 'bg-primary text-white' : 'bg-gray-200'
                    }`}
                    aria-current={num === page ? 'page' : undefined}
                    type='button'
                  >
                    {num}
                  </button>
                )
              )}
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
    </>
  );
};

export default Home;
