import { Folder } from '@/components/atoms/Folder';
import { useState } from 'react';
import AppSidebar from '@/components/organisms/AppSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '../components/SEO';
import { IoMdMenu } from 'react-icons/io';

const Home = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  return (
    <>
      <SEO title='마이페이지 | Loggle' description='로글의 마이페이지입니다.' />
      <div className='w-full min-h-screen flex flex-row bg-[#F4F4F4]'>
        <AppSidebar/>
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
