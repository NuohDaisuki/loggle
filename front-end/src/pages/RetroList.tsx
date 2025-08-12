import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoAdd } from 'react-icons/io5';
import { IoArrowBack } from 'react-icons/io5';
import { IoTimeOutline } from 'react-icons/io5';
import { IoPerson } from 'react-icons/io5';
import { Toast } from '@/components/retro/common/Toast';
import { NetworkStatus } from '@/components/retro/common/NetworkStatus';
import type { ToastState } from '@/types/retro';

// 타입 정의
interface RetroItem {
  retroId: number;
  title: string;
  authorId: number;
  createdAt: string;
}

interface RetroListResponse {
  message: string;
  data: RetroItem[];
}

interface ProjectInfo {
  projectId: number;
  title: string;
  description?: string;
  isTeam: boolean;
}

interface FolderInfo {
  folderId: number;
  folderName: string;
}

const RetroList: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const [searchParams] = useSearchParams();
  const folderId = searchParams.get('folderId');
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 상태 관리
  const [projectInfo, setProjectInfo] = useState<ProjectInfo | null>(null);
  const [folderInfo, setFolderInfo] = useState<FolderInfo | null>(null);
  const [retroList, setRetroList] = useState<RetroItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isAdmin, setIsAdmin] = useState(false);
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

  // 데이터 로드
  useEffect(() => {
    if (!projectId) {
      showToast('error', '프로젝트 ID가 없습니다');
      navigate('/retro');
      return;
    }

    Promise.all([
      fetchProjectInfo(),
      fetchRetroList(),
      checkAdminPermission(),
      folderId ? fetchFolderInfo() : Promise.resolve(),
    ]).finally(() => {
      setIsLoading(false);
    });
  }, [projectId, folderId]);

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
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

      const result = await response.json();
      setProjectInfo(result.data);
    } catch (error) {
      console.error('프로젝트 정보 조회 실패:', error);
      showToast('error', '프로젝트 정보를 불러올 수 없습니다');
    }
  };

  // 폴더 정보 가져오기
  const fetchFolderInfo = async () => {
    if (!folderId) return;

    try {
      const response = await fetch(`/api/v1/retro-folders/${folderId}`);
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

      const result = await response.json();
      setFolderInfo(result.data);
    } catch (error) {
      console.error('폴더 정보 조회 실패:', error);
      showToast('error', '폴더 정보를 불러올 수 없습니다');
    }
  };

  // 회고 목록 가져오기
  const fetchRetroList = async () => {
    try {
      const params = new URLSearchParams({
        retroProjectId: projectId!,
      });

      if (folderId) {
        params.append('retroFolderId', folderId);
      }

      const response = await fetch(`/api/v1/retros?${params.toString()}`);

      if (!response.ok) {
        if (response.status === 400) {
          throw new Error('개인 프로젝트에서는 폴더를 선택해야 합니다');
        }
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const result: RetroListResponse = await response.json();
      setRetroList(result.data);
    } catch (error) {
      console.error('회고 목록 조회 실패:', error);
      showToast(
        'error',
        error instanceof Error
          ? error.message
          : '회고 목록을 불러올 수 없습니다'
      );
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
    navigate(`/projects/${projectId}/retro-folders`);
  };

  // 회고 생성 페이지로 이동
  const handleCreateRetro = () => {
    const createUrl = folderId
      ? `/projects/${projectId}/retro-folders/${folderId}/retros/create`
      : `/projects/${projectId}/retros/create`;
    navigate(createUrl);
  };

  // 회고 상세 페이지로 이동
  const handleRetroClick = (retroId: number) => {
    navigate(`/projects/${projectId}/retros/${retroId}`);
  };

  // 날짜 포맷팅
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return <LoadingScreen type='initial' />;
  }

  const pageTitle = folderId
    ? `${folderInfo?.folderName || '폴더'} 회고 목록`
    : `${projectInfo?.title || '프로젝트'} 전체 회고`;

  return (
    <>
      <NetworkStatus />

      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      <SEO
        title={`${pageTitle} | Loggle`}
        description={`${projectInfo?.title || '프로젝트'}의 회고를 확인하고 관리하세요.`}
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
                    {pageTitle}
                  </h1>
                  <p className='text-base-muted mt-1'>
                    {folderId
                      ? `${folderInfo?.folderName} 폴더의 회고를 확인하세요.`
                      : `${projectInfo?.title} 프로젝트의 모든 회고를 확인하세요.`}
                  </p>
                </div>
              </div>

              {/* 회고 생성 버튼 */}
              {(isAdmin || !projectInfo?.isTeam) && (
                <Button
                  size='md'
                  color='primary'
                  onClick={handleCreateRetro}
                  disabled={!isOnline}
                  className='flex items-center gap-2'
                >
                  <IoAdd className='w-4 h-4' />
                  회고 작성
                </Button>
              )}
            </div>
          </div>

          {/* 회고 목록 */}
          <div className='bg-base-white rounded-xl p-6 shadow-sm'>
            <div className='mb-6'>
              <h2 className='text-lg font-semibold text-base-foreground mb-2'>
                회고 목록
                <span className='ml-2 text-sm font-normal text-base-muted'>
                  ({retroList.length}개)
                </span>
              </h2>
              <p className='text-sm text-base-muted'>
                작성된 회고를 선택하여 자세한 내용을 확인하세요.
              </p>
            </div>

            {/* 회고 리스트 */}
            {retroList.length > 0 ? (
              <div className='space-y-3'>
                {retroList.map((retro) => (
                  <div
                    key={retro.retroId}
                    onClick={() => handleRetroClick(retro.retroId)}
                    className='p-4 border border-base-muted-40 rounded-lg hover:bg-base-muted-20 hover:border-primary-500 transition-all cursor-pointer'
                  >
                    <div className='flex items-start justify-between'>
                      <div className='flex-1'>
                        <h3 className='font-medium text-base-foreground mb-2'>
                          {retro.title}
                        </h3>
                        <div className='flex items-center gap-4 text-sm text-base-muted'>
                          <div className='flex items-center gap-1'>
                            <IoPerson className='w-4 h-4' />
                            <span>작성자 ID: {retro.authorId}</span>
                          </div>
                          <div className='flex items-center gap-1'>
                            <IoTimeOutline className='w-4 h-4' />
                            <span>{formatDate(retro.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                      <div className='text-base-muted'>→</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className='text-center py-12'>
                <div className='w-16 h-16 bg-base-muted-30 rounded-full flex items-center justify-center mx-auto mb-4'>
                  <span className='text-2xl'>📝</span>
                </div>
                <h3 className='text-lg font-medium text-base-foreground mb-2'>
                  아직 회고가 없습니다
                </h3>
                <p className='text-base-muted mb-4'>
                  첫 번째 회고를 작성해보세요.
                </p>
                {(isAdmin || !projectInfo?.isTeam) && (
                  <Button
                    size='md'
                    color='primary'
                    onClick={handleCreateRetro}
                    disabled={!isOnline}
                    className='flex items-center gap-2 mx-auto'
                  >
                    <IoAdd className='w-4 h-4' />
                    회고 작성하기
                  </Button>
                )}
              </div>
            )}

            {/* 권한 안내 */}
            {projectInfo?.isTeam && !isAdmin && (
              <div className='mt-6 bg-base-muted-30 p-4 rounded-lg'>
                <div className='flex items-start gap-3'>
                  <span className='text-base-muted'>ℹ️</span>
                  <div>
                    <h3 className='font-medium text-base-foreground mb-1'>
                      팀 프로젝트 회고 안내
                    </h3>
                    <p className='text-sm text-base-muted'>
                      팀 프로젝트에서는 프로젝트 관리자만 회고를 생성할 수
                      있습니다. 관리자에게 문의하여 회고 작성을 요청하세요.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default RetroList;
