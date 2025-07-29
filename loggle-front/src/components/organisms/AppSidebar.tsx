import { useState } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { IoMdMenu } from 'react-icons/io';

const AppSidebar = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  return (
    <>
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
    </>
  );
};

export default AppSidebar;
