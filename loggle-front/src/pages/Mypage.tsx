import { useState } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { IoMdMenu } from 'react-icons/io';
import useUserStore from '../store/useUserStore';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { SEO } from '../components/SEO';
import axiosInstance from '@/lib/axios';
const Mypage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { clearUserInfo } = useUserStore();
  const navigate = useNavigate();

  const handleLogoutButton = async () => {
    try {
      // 1. 서버에 로그아웃 요청 (선택: 서버에서 RefreshToken 제거)
      await axiosInstance.post('/auth/logout'); // 백엔드가 해당 API 제공해야 함

      // 2. 클라이언트 상태 초기화
      clearUserInfo();
      toast.success("로그아웃되었습니다.");

      // 3. 로그인 페이지 등으로 리다이렉트
      navigate('/login');
    } catch (error) {
      toast.error("잘못된 요청입니다.");
      console.error('로그아웃 실패:', error);
      // fallback 처리: 그래도 유저 상태는 지움
      clearUserInfo();
      navigate('/error');
    }
  };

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
        {/* 메인 컨텐츠 영역 */}
        <div className='flex-1 min-w-0 px-4 lg:px-8 py-6 overflow-y-auto'>
          {/* 모바일 메뉴 버튼 */}
          <button
            onClick={() => setIsSidebarOpen(true)}
            className='lg:hidden mb-2 p-2 hover:bg-gray-100 rounded-lg'
          >
            <IoMdMenu className='w-6 h-6 text-gray-600' />
          </button>
          <div className='flex items-center gap-[0.75rem]'>
            <div className='flex-1'>
              {/* <Title title="마이페이지" subtitle="나의 정보를 확인해보세요" /> */}
            </div>
            <button
              onClick={handleLogoutButton}
              className='flex-shrink-0 w-[6.25rem] px-[0.75rem] py-[0.5rem] bg-white text-gray-900 border border-gray-200 rounded-md hover:bg-gray-50 text-xs lg:text-sm h-[2.25rem]'
            >
              로그아웃
            </button>
          </div>
          <div className='mt-4 flex justify-center'>
            <div className='w-full lg:w-[87.5rem] space-y-4'>
              {/* <MypageProfile />
							<MypagePassword />
							<MypageExit /> */}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Mypage;
