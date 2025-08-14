import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoArrowBack, IoPencil, IoTrash, IoSettings } from 'react-icons/io5';
import { IoTimeOutline, IoPerson } from 'react-icons/io5';
import { Toast } from '@/components/retro/common/Toast';
import { NetworkStatus } from '@/components/retro/common/NetworkStatus';
import ConfirmModal from '@/components/organisms/ConfirmModal';
import type { ToastState, ConfirmModalState, AIRetroContent, RetroTemplate } from '@/types/retro';
import { retroService, type RetroItem } from '@/services/retroService';
import { retroProjectService, type RetroProjectDetail } from '@/services/retroProjectService';
import { retroFolderService, type RetroFolder } from '@/services/retroFolderService';
import { useRetroPermission } from '@/hooks/useRetroPermission';

import type { RetroDetailResponse } from '@/services/retroService';

interface RetroDetail extends RetroDetailResponse {
  template?: RetroTemplate;
  content?: AIRetroContent;
}

const RetroDetails: React.FC = () => {
  const { projectId, folderId, retroId } = useParams<{ projectId: string; folderId?: string; retroId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 상태 관리
  const [retroDetail, setRetroDetail] = useState<RetroDetail | null>(null);
  const [projectInfo, setProjectInfo] = useState<RetroProjectDetail | null>(null);
  const [folderInfo, setFolderInfo] = useState<RetroFolder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isTeamProject, setIsTeamProject] = useState<boolean | null>(null);
  const [isProjectMenuOpen, setIsProjectMenuOpen] = useState(false);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const showToast = (
    type: 'success' | 'error' | 'warning' | 'info',
    message: string
  ) => {
    setToast({ type, message });
  };

  // 권한 체크 훅 사용
  const { permissions: projectPermissions, isLoading: isPermissionLoading } = useRetroPermission({
    retroProjectId: parseInt(projectId || '0'),
    requiredPermissions: { canRead: true },
    redirectTo: '/retro-projects',
    showToast,
  });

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

  // 프로젝트 메뉴 외부 클릭 시 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.settings-menu') || target.closest('.dropdown-menu')) {
        return;
      }
      setIsProjectMenuOpen(false);
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  // 데이터 로드
  useEffect(() => {
    if (!projectId || !retroId) {
      showToast('error', '프로젝트 ID 또는 회고 ID가 없습니다');
      navigate('/retro-projects');
      return;
    }

    loadAllData();
  }, [projectId, folderId, retroId]);

  const loadAllData = async () => {
    try {
      setIsLoading(true);
      // 1. 프로젝트 정보 로드
      await fetchProjectInfo();
      // 2. 회고 상세 정보 로드
      await fetchRetroDetail();
      // 3. 폴더 정보 로드 (팀 프로젝트에서 folderId가 있는 경우만)
      if (folderId) {
        await fetchFolderInfo();
      }
    } catch (error) {
      console.error('데이터 로드 실패:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 프로젝트 정보 가져오기
  const fetchProjectInfo = async () => {
    try {
      const projectData = await retroProjectService.detail(Number(projectId));
      setProjectInfo(projectData);
    } catch (error) {
      console.error('프로젝트 정보 조회 실패:', error);
      showToast('error', '프로젝트 정보를 불러올 수 없습니다');
    }
  };

  // 회고 데이터로 팀/개인 프로젝트 구별
  useEffect(() => {
    if (retroDetail) {
      setIsTeamProject(retroDetail.isTeam);
    }
  }, [retroDetail]);

  // 폴더 정보 가져오기
  const fetchFolderInfo = async () => {
    if (!folderId) return;

    try {
      const folderData = await retroFolderService.detail(Number(folderId));
      setFolderInfo(folderData);
    } catch (error) {
      console.error('폴더 정보 조회 실패:', error);
      showToast('error', '폴더 정보를 불러올 수 없습니다');
    }
  };

  // 회고 상세 정보 가져오기
  const fetchRetroDetail = async () => {
    try {
      const retroData = await retroService.detail(Number(retroId));
      setRetroDetail(retroData);
    } catch (error) {
      console.error('회고 상세 조회 실패:', error);
      showToast('error', '회고 상세 정보를 불러올 수 없습니다');
    }
  };

  // 뒤로가기
  const handleGoBack = () => {
    if (isTeamProject) {
      // 팀 프로젝트 → 폴더 내 회고 목록으로
      navigate(`/retro-projects/${projectId}/folders/${folderId}/retros`);
    } else {
      // 개인 프로젝트 → 회고 목록으로
      navigate(`/retro-projects/${projectId}/retros`);
    }
  };

  // 회고 수정 페이지로 이동
  const handleEditRetro = () => {
    if (isTeamProject) {
      navigate(`/retro-projects/${projectId}/folders/${folderId}/retros/${retroId}/edit`);
    } else {
      navigate(`/retro-projects/${projectId}/retros/${retroId}/edit`);
    }
  };

  // 회고 삭제 처리
  const handleDeleteRetro = async () => {
    try {
      await retroService.remove(Number(retroId));
      showToast('success', '회고가 삭제되었습니다');
      handleGoBack();
    } catch (error) {
      console.error('회고 삭제 실패:', error);
      showToast('error', '회고 삭제에 실패했습니다');
    }
  };

  // 날짜 포맷팅 (한국 시간 +9시간)
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    // UTC 시간에 9시간 추가 (한국 시간)
    const koreanTime = new Date(date.getTime() + (9 * 60 * 60 * 1000));
    return koreanTime.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // 템플릿 이름 변환
  const getTemplateName = (template?: string) => {
    switch (template?.toLowerCase()) {
      case 'kpt':
        return 'KPT (Keep, Problem, Try)';
      case 'til':
        return 'TIL (Today I Learned)';
      case 'css':
        return 'CSS (Continue, Stop, Start)';
      case 'none':
        return '자유형';
      default:
        return template || '알 수 없음';
    }
  };

  // 회고 내용 렌더링
  const renderRetroContent = (content?: any, template?: string) => {
    if (!content) {
      return <p className="text-base-muted">내용이 없습니다.</p>;
    }

    switch (template?.toLowerCase()) {
      case 'kpt':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-green-600 mb-3">Keep (유지할 것)</h3>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="whitespace-pre-wrap">{content.keep}</p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-red-600 mb-3">Problem (문제점)</h3>
              <div className="bg-red-50 p-4 rounded-lg">
                <p className="whitespace-pre-wrap">{content.problem}</p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-blue-600 mb-3">Try (시도할 것)</h3>
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="whitespace-pre-wrap">{content.try}</p>
              </div>
            </div>
          </div>
        );

      case 'til':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-purple-600 mb-3">Today (오늘 한 일)</h3>
              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="whitespace-pre-wrap">{content.today}</p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-orange-600 mb-3">Insight (인사이트)</h3>
              <div className="bg-orange-50 p-4 rounded-lg">
                <p className="whitespace-pre-wrap">{content.insight}</p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-indigo-600 mb-3">Learned (배운 것)</h3>
              <div className="bg-indigo-50 p-4 rounded-lg">
                <p className="whitespace-pre-wrap">{content.learned}</p>
              </div>
            </div>
          </div>
        );

      case 'css':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-green-600 mb-3">Continue (계속할 것)</h3>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="whitespace-pre-wrap">{content.continue}</p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-red-600 mb-3">Stop (중단할 것)</h3>
              <div className="bg-red-50 p-4 rounded-lg">
                <p className="whitespace-pre-wrap">{content.stop}</p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-blue-600 mb-3">Start (시작할 것)</h3>
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="whitespace-pre-wrap">{content.start}</p>
              </div>
            </div>
          </div>
        );

      case 'none':
        if ('text' in content) {
          return (
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="whitespace-pre-wrap">{content.text}</p>
            </div>
          );
        } else if ('Q1' in content) {
          return (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-700 mb-3">Q1. {content.Q1}</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="whitespace-pre-wrap">{content.A1}</p>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-700 mb-3">Q2. {content.Q2}</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="whitespace-pre-wrap">{content.A2}</p>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-700 mb-3">Q3. {content.Q3}</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="whitespace-pre-wrap">{content.A3}</p>
                </div>
              </div>
            </div>
          );
        }
        return <p className="text-base-muted">내용을 표시할 수 없습니다.</p>;

      default:
        return <p className="text-base-muted">알 수 없는 템플릿입니다.</p>;
    }
  };

  if (isLoading || isPermissionLoading) {
    return <LoadingScreen type='initial' />;
  }

  if (!retroDetail) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">회고를 찾을 수 없습니다</h2>
          <p className="text-base-muted mb-4">요청하신 회고가 존재하지 않거나 삭제되었습니다.</p>
          <Button onClick={handleGoBack} color="primary">
            목록으로 돌아가기
          </Button>
        </div>
      </div>
    );
  }

  const pageTitle = `${retroDetail.title} | Loggle`;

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
      <ConfirmModal
        {...confirmModal}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        confirmText='삭제'
        cancelText='취소'
        confirmColor='danger'
      />
      <SEO
        title={pageTitle}
        description={`${retroDetail.title} 회고의 상세 내용을 확인하세요.`}
      />

      <div className='w-full min-h-screen flex flex-row bg-base-muted-30'>
        <div className='hidden lg:block w-[14.875rem] shrink-0'>
          <Sidebar />
        </div>
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        <div className='flex-1 min-w-0 px-4 lg:px-8 py-6 overflow-y-auto'>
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
                    {retroDetail.title}
                  </h1>
                  <p className='text-base-muted mt-1'>
                    {projectInfo?.title} 프로젝트의 회고
                  </p>
                </div>
              </div>

              {/* 회고 관리 버튼 */}
              {projectPermissions?.canManageRetros && (
                <div className='flex items-center gap-3'>
                  <Button
                    size='md'
                    color='secondary'
                    onClick={handleEditRetro}
                    disabled={!isOnline}
                    className='flex items-center gap-2'
                  >
                    <IoPencil className='w-4 h-4' />
                    수정
                  </Button>
                  <div className='relative settings-menu'>
                    <Button
                      variant='icon'
                      size='lg'
                      onClick={() => setIsProjectMenuOpen(!isProjectMenuOpen)}
                      className='flex items-center gap-1 text-gray-400 hover:text-gray-600'
                    >
                      <IoSettings className='w-7 h-7' />
                    </Button>
                    
                    {/* 드롭다운 메뉴 */}
                    {isProjectMenuOpen && (
                      <div className='absolute right-0 top-12 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20 min-w-[180px] dropdown-menu'>
                        <button
                          onClick={() => {
                            setIsProjectMenuOpen(false);
                            setConfirmModal({
                              isOpen: true,
                              title: '회고 삭제',
                              message: '정말로 이 회고를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.',
                              onConfirm: () => {
                                setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                                handleDeleteRetro();
                              },
                            });
                          }}
                          className='w-full px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2'
                        >
                          <IoTrash className='w-4 h-4' />
                          회고 삭제
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 회고 상세 내용 */}
          <div className='bg-base-white rounded-xl p-6 shadow-sm'>
            {/* 회고 메타 정보 */}
            <div className='mb-8 p-4 bg-base-muted-30 rounded-lg'>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div className='flex items-center gap-2'>
                  <IoTimeOutline className='w-4 h-4 text-base-muted' />
                  <span className='text-sm text-base-muted'>작성일:</span>
                  <span className='font-medium'>{formatDate(retroDetail.createdAt)}</span>
                </div>
                {!retroDetail.isTeam && retroDetail.template && (
                  <div className='flex items-center gap-2'>
                    <span className='text-sm text-base-muted'>템플릿:</span>
                    <span className='font-medium'>{getTemplateName(retroDetail.template)}</span>
                  </div>
                )}
                {!retroDetail.isTeam && retroDetail.description && (
                  <div className='md:col-span-2'>
                    <span className='text-sm text-base-muted'>설명:</span>
                    <p className='mt-1 text-sm'>{retroDetail.description}</p>
                  </div>
                )}
              </div>
            </div>

            {/* 회고 내용 */}
            <div>
              <h2 className='text-xl font-semibold text-base-foreground mb-6'>
                회고 내용
              </h2>
              {renderRetroContent(retroDetail.content, retroDetail.template)}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RetroDetails;
