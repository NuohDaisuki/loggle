import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoAdd } from 'react-icons/io5';
import { IoArrowBack } from 'react-icons/io5';
import RetroFolders from '@/components/retro/common/RetroFolders';
import { Toast } from '@/components/retro/common/Toast';
import { NetworkStatus } from '@/components/retro/common/NetworkStatus';
import type { ToastState } from '@/types/retro';

// 타입 정의
interface ProjectInfo {
  projectId: number;
  title: string;
  description?: string;
  isTeam?: boolean;
}

interface ProjectResponse {
  message: string;
  data: ProjectInfo;
}

const RetroFolderList: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 상태 관리
  const [projectInfo, setProjectInfo] = useState<ProjectInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isAdmin, setIsAdmin] = useState(false);

  // 에러 및 토스트
  const [toast, setToast] = useState<ToastState | null>(null);

  // 네트워크 상태 감지
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast('success', '네트워크가 다시 연결되었습니다');
    };

    const handleOffline = () => {
      setIsOnline(false);
      showToast('warning', '네트워크 연결이 끊어졌습니다');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // 프로젝트 정보 및 권한 확인
  useEffect(() => {
    if (!projectId) {
      showToast('error', '프로젝트 ID가 없습니다');
      navigate('/retro');
      return;
    }

    fetchProjectInfo();
    checkAdminPermission();
  }, [projectId, navigate]);

  const showToast = (
    type: 'success' | 'error' | 'warning' | 'info',
    message: string
  ) => {
    setToast({ type, message });
  };

  // 프로젝트 정보 가져오기
  const fetchProjectInfo = async () => {
    try {
      const response = await fetch(`/api/v1/projects/${projectId}`);

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const result: ProjectResponse = await response.json();
      setProjectInfo(result.data);
    } catch (error) {
      console.error('프로젝트 정보 조회 실패:', error);
      showToast('error', '프로젝트 정보를 불러올 수 없습니다');
      navigate('/retro');
    } finally {
      setIsLoading(false);
    }
  };

  // 관리자 권한 확인
  const checkAdminPermission = async () => {
    try {
      const response = await fetch(`/api/v1/projects/${projectId}/permissions`);

      if (response.ok) {
        const result = await response.json();
        setIsAdmin(result.data?.isAdmin || false);
      }
    } catch (error) {
      console.error('권한 확인 실패:', error);
      setIsAdmin(false);
    }
  };

  // 뒤로가기
  const handleGoBack = () => {
    navigate('/retro');
  };

  // 회고 폴더 생성 페이지로 이동
  const handleCreateRetroFolder = () => {
    navigate(`/projects/${projectId}/retro-folders/create`);
  };

  // 전체 회고 보기 (팀 프로젝트인 경우)
  const handleViewAllRetros = () => {
    navigate(`/projects/${projectId}/retros`);
  };

  if (isLoading) {
    return <LoadingScreen type='initial' />;
  }

  return (
    <>
      <NetworkStatus />

      {/* 토스트 알림 */}
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      <SEO
        title={`${projectInfo?.title || '프로젝트'} 회고 폴더 | Loggle`}
        description={`${projectInfo?.title || '프로젝트'}의 회고 폴더 목록을 확인하세요.`}
      />

      <div className='w-full min-h-screen flex flex-row bg-base-muted-30'>
        {/* 데스크톱 Sidebar */}
        <div className='hidden lg:block w-[14.875rem] shrink-0'>
          <Sidebar />
        </div>

        {/* 모바일 Sidebar */}
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* 메인 콘텐츠 영역 */}
        <div className='flex-1 min-w-0 px-4 lg:px-8 py-6 overflow-y-auto'>
          {/* 모바일 메뉴 버튼 */}
          <button
            onClick={() => setIsSidebarOpen(true)}
            className='lg:hidden mb-2 p-2 hover:bg-base-muted-30 rounded-lg'
          >
            <IoMdMenu className='w-6 h-6 text-base-muted' />
          </button>

          {/* 헤더 */}
          <div className='bg-base-white rounded-xl p-6 mb-6 shadow-sm'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-4'>
                <button
                  onClick={handleGoBack}
                  className='p-2 hover:bg-transparent rounded-lg transition-colors'
                >
                  <IoArrowBack className='w-5 h-5 text-base-muted' />
                </button>
                <div>
                  <h1 className='text-2xl font-bold text-base-foreground'>
                    {projectInfo?.title || '프로젝트'} 회고 폴더
                  </h1>
                  <p className='text-base-muted mt-1'>
                    {projectInfo?.description ||
                      '팀의 회고 폴더를 확인하고 관리하세요.'}
                  </p>
                </div>
              </div>

              {/* 관리자 버튼들 */}
              <div className='flex items-center gap-3'>
                {/* 팀 프로젝트인 경우 전체 회고 보기 버튼 */}
                {projectInfo?.isTeam && (
                  <Button
                    size='md'
                    color='secondary'
                    onClick={handleViewAllRetros}
                    disabled={!isOnline}
                    className='flex items-center gap-2'
                  >
                    📝 전체 회고 보기
                  </Button>
                )}

                {/* 관리자만 회고 폴더 생성 버튼 표시 */}
                {isAdmin && (
                  <Button
                    size='md'
                    color='primary'
                    onClick={handleCreateRetroFolder}
                    disabled={!isOnline}
                    className='flex items-center gap-2'
                  >
                    <IoAdd className='w-4 h-4' />
                    회고 폴더 생성
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* 회고 폴더 목록 */}
          <div className='bg-base-white rounded-xl p-6 shadow-sm'>
            <div className='mb-6'>
              <h2 className='text-lg font-semibold text-base-foreground mb-2'>
                회고 폴더 목록
              </h2>
              <p className='text-sm text-base-muted'>
                생성된 회고 폴더를 선택하여 팀 회고를 확인하고 참여하세요.
              </p>
            </div>

            {/* RetroFolders 컴포넌트 사용 */}
            <RetroFolders retroProjectId={parseInt(projectId || '0')} />

            {/* 관리자 안내 (권한이 없는 경우) */}
            {!isAdmin && (
              <div className='mt-6 bg-base-muted-30 p-4 rounded-lg'>
                <div className='flex items-start gap-3'>
                  <span className='text-base-muted'>ℹ️</span>
                  <div>
                    <h3 className='font-medium text-base-foreground mb-1'>
                      회고 폴더 생성 안내
                    </h3>
                    <p className='text-sm text-base-muted'>
                      회고 폴더는 프로젝트 관리자만 생성할 수 있습니다.
                      관리자에게 문의하여 새로운 회고 폴더를 요청하세요.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 추가 정보 섹션 */}
          <div className='mt-6 grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div className='bg-base-white rounded-xl p-4 shadow-sm'>
              <div className='flex items-center gap-3'>
                <div className='w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center'>
                  <span className='text-blue-600'>📝</span>
                </div>
                <div>
                  <h3 className='font-medium text-base-foreground'>
                    회고 작성
                  </h3>
                  <p className='text-sm text-base-muted'>
                    개인 회고를 작성해보세요
                  </p>
                </div>
              </div>
            </div>

            <div className='bg-base-white rounded-xl p-4 shadow-sm'>
              <div className='flex items-center gap-3'>
                <div className='w-10 h-10 bg-green-100 rounded-full flex items-center justify-center'>
                  <span className='text-green-600'>👥</span>
                </div>
                <div>
                  <h3 className='font-medium text-base-foreground'>팀 공유</h3>
                  <p className='text-sm text-base-muted'>
                    팀원들과 회고를 공유하세요
                  </p>
                </div>
              </div>
            </div>

            <div className='bg-base-white rounded-xl p-4 shadow-sm'>
              <div className='flex items-center gap-3'>
                <div className='w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center'>
                  <span className='text-purple-600'>📈</span>
                </div>
                <div>
                  <h3 className='font-medium text-base-foreground'>
                    성장 추적
                  </h3>
                  <p className='text-sm text-base-muted'>
                    개선점을 지속적으로 추적하세요
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RetroFolderList;
