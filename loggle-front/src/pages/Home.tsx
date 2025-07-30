import ProjectFolders from '@/components/organisms/ProjectFolders';
import { useState } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '../components/SEO';
import { IoMdMenu } from 'react-icons/io';
import Calendar from '@/components/organisms/Calendar';

const Home = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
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
          <h1>홈페이지</h1>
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
        </div>
      </div>
    </>
  );
};

export default Home;
