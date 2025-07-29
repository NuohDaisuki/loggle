import { Folder } from '@/components/atoms/Folder';
import { useState } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '../components/SEO';
import { IoMdMenu } from 'react-icons/io';

const Home = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  return (
    <>
      <SEO title='마이페이지 | Loggle' description='로글의 마이페이지입니다.' />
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
        <div className='flex-1 min-w-0 px-4 lg:px-8 py-6 overflow-y-auto'>
          {/* 모바일 메뉴 버튼 */}
          <button
            onClick={() => setIsSidebarOpen(true)}
            className='lg:hidden mb-2 p-2 hover:bg-gray-100 rounded-lg'
          >
            <IoMdMenu className='w-6 h-6 text-gray-600' />
          </button>
        </div>
        <div className='flex-2'>
          <h1>홈페이지</h1>
          <Folder color='secondary' size='xl'>
            <div className='flex flex-col w-full h-full'>
              <span className='text-sm font-semibold mb-auto truncate max-w-[7rem]'>
                이름이 길면 사라져요아싸라비아
              </span>
              {/* 나머지 콘텐츠가 아래로 */}
              <div className='flex-1 flex items-center justify-center'>
                {/* 예: 썸네일, 버튼, 설명 등 */}
                <img src="cats/cat1.png" width={40}></img>
              </div>
            </div>
          </Folder>
        </div>
      </div>
    </>
  );
};

export default Home;
