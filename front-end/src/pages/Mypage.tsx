import { useEffect, useState } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { IoMdMenu } from 'react-icons/io';
import useUserStore from '../store/useUserStore';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { SEO } from '../components/SEO';
import axiosInstance from '@/lib/axios';
import { Button } from '@/components/atoms/Button';
import { FormRow } from '@/components/organisms/FormRow';

import ProfileSection from '../components/templates/ProfileSection';
import ProfileConfirmModal from '../components/templates/ProfileConfirmModal';
import ConfirmModal from '@/components/organisms/ConfirmModal';
import BadCat from '@/components/atoms/ErrorCatAnimation';
import type { AxiosError } from 'axios';
import { userService } from '@/services/userService';
import type { ApiErrorResponse } from '@/types/apiErrorResponse';

const Mypage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { userInfo, setUserInfo, clearUserInfo } = useUserStore();
  const navigate = useNavigate();

  //사용자 정보가 zustand에 없다면 사용자 조회 api 호출
  useEffect(() => {
    if (!userInfo) {
      userService
        .getUser()
        .then((data) => {
          setUserInfo(data);
        })
        .catch((err) => {
          // console.error('사용자 정보 조회 실패:', err);
          // 여기선 이미 userService에서 로그인 리다이렉트 처리함
        });
    }
  }, [userInfo]);

  const handleLogoutButton = async () => {
    try {
      // 1. 서버에 로그아웃 요청
      await userService.logout(
        () => {
          // 2. 클라이언트 상태 초기화
          clearUserInfo();
          toast.success('로그아웃되었습니다.');
          // 3. 로그인 페이지로 리다이렉트
          navigate('/login');
        },
        (error: ApiErrorResponse) => {
          // console.error('로그아웃 실패:', error);
          if (error instanceof Error) {
            if (error.message === '서버 연결 실패') {
              toast.error('잠시 후 다시 시도해주세요.');
              return;
            }
            if (error.message === 'UNAUTHORIZED') {
              navigate('/login');
              return;
            }
          }
          if ((error as unknown as AxiosError)?.response?.status === 400) {
            toast.error('잘못된 요청입니다.');
            return;
          }
          // 그 외의 모든 에러는 에러 페이지로 이동
          navigate('/error');
        }
      );
    } catch (error) {
      // console.error('로그아웃 중 에러 발생:', error);
      navigate('/error');
    }
  };

  // 모달 상태
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // 프로필 변경 버튼
  const handleProfileChange = (file: File) => {
    setPendingFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setIsModalOpen(true);
  };

  // 모달에서 확인 시 프로필 업데이트
  const handleConfirmChange = async () => {
    if (pendingFile && userInfo) {
      try {
        // 프로필 이미지를 위한 FormData 구성
        const formData = new FormData();
        formData.append('profileImage', pendingFile);

        // API 호출
        await axiosInstance.patch('/users', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        // 클라이언트 상태 업데이트
        const profileUrl = URL.createObjectURL(pendingFile);
        setUserInfo({ ...userInfo, profile: profileUrl });

        toast.success('프로필이 변경되었습니다.');
        setPendingFile(null);
      } catch (error) {
        toast.error('프로필 변경에 실패했습니다. 다시 시도해주세요.');
        // console.error('프로필 변경 실패:', error);
      }
    }

    setIsModalOpen(false);
  };

  // 기본 프로필로 변경
  const handleOpenResetModal = () => {
    // console.log('Reset modal open!');
    setIsResetModalOpen(true);
  };

  // 기본 프로필 모달에서 확인 시
  const handleConfirmReset = () => {
    if (userInfo) {
      setUserInfo({ ...userInfo, profile: null });
      toast.success('기본 프로필로 변경되었습니다.');
    }
    setIsResetModalOpen(false);
  };

  return (
    <>
      <SEO title='마이페이지 | Loggle' description='로글의 마이페이지입니다.' />
      <div className='w-full min-h-screen flex flex-row bg-[#F4F4F4]'>
        {/* Sidebar */}
        <div className='hidden lg:block w-[14.875rem] shrink-0'>
          <Sidebar />
        </div>
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* 메인 컨텐츠 */}
        <div className='flex-1 min-w-0 flex flex-col overflow-y-auto'>
          {/* 헤더 */}
          <div className='sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200/50 px-4 lg:px-8 py-4'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className='lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200'
                >
                  <IoMdMenu className='w-6 h-6 text-gray-600' />
                </button>
                <h1 className='text-xl font-semibold text-gray-800 hidden sm:block'>
                  마이페이지
                </h1>
              </div>

              <div className='flex items-center gap-2'>
                <button
                  onClick={handleLogoutButton}
                  className='w-[6.25rem] px-[0.75rem] py-[0.5rem] bg-white text-gray-900 border border-gray-200 rounded-md hover:bg-gray-50 text-xs lg:text-sm h-[2.25rem]'
                >
                  로그아웃
                </button>
              </div>
            </div>
          </div>

          {/* 본문 */}
          <div className='flex-1 px-4 lg:px-8 py-6'>
            <div className='mt-4 flex justify-center'>
              <div className='w-full lg:w-[87.5rem] flex flex-col lg:flex-row gap-6'>
                {/* 왼쪽: 프로필 */}
                <section className='flex-1 lg:max-w-sm bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col items-center'>
                  <h2 className='text-lg font-medium text-gray-800 mb-6 flex items-center gap-2 self-start'>
                    <div className='w-1 h-6 bg-stone-600 rounded-full'></div>
                    프로필 사진
                  </h2>

                  <ProfileSection
                    profileUrl={userInfo?.profile}
                    onChangeProfile={handleProfileChange}
                    onResetProfile={handleOpenResetModal}
                  />
                </section>

                {/* 오른쪽: 개인정보 */}
                <section className='flex-[2] bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
                  <h2 className='text-lg font-medium text-gray-800 mb-4 flex items-center gap-2'>
                    <div className='w-1 h-6 bg-stone-600 rounded-full'></div>
                    개인 정보 수정
                  </h2>

                  <div className='space-y-4'>
                    <FormRow
                      label='이메일'
                      value={userInfo?.email}
                      disabledInput
                    />
                    <FormRow
                      label='닉네임'
                      value={userInfo?.nickname}
                      buttonText='변경하기'
                    />
                    <FormRow label='GitHub 액세스 토큰' buttonText='변경하기' />
                    <FormRow
                      label='GitLab 액세스 토큰'
                      placeholder='토큰 입력'
                      buttonText='등록하기'
                    />

                    <div className='pt-4'>
                      <Button
                        size='md'
                        width='full'
                        color='primary'
                        className='border border-gray-200 h-[2.75rem]'
                      >
                        회원 탈퇴
                      </Button>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 프로필 변경 모달 */}
      <ProfileConfirmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmChange}
        previewUrl={previewUrl}
      />

      {/* 기본 프로필 변경 확인 모달 */}
      <ConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={handleConfirmReset}
        title='기본 프로필로 변경'
        message='현재 프로필을 삭제할까요?'
        confirmText='삭제'
        cancelText='취소'
        confirmColor='secondary'
      >
        <div className='flex flex-col items-center justify-center space-y-3'>
          <BadCat />
          <p className='text-sm text-red-400'>
            기본 프로필로 변경하면,현재 프로필은 삭제돼요!
          </p>
        </div>
      </ConfirmModal>
    </>
  );
};

export default Mypage;
