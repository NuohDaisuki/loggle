import React, { useState, useEffect } from 'react';
// import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoAdd, IoPencil, IoTrash, IoSettings } from 'react-icons/io5';
import { IoArrowBack } from 'react-icons/io5';
import { IoTimeOutline } from 'react-icons/io5';
import { IoPerson } from 'react-icons/io5';
import { Toast } from '@/components/retro/common/Toast';
import { NetworkStatus } from '@/components/retro/common/NetworkStatus';
import type { ToastState } from '@/types/retro';
import { retroProjectService } from '@/services/retroProjectService';
import { retroService, type RetroItem } from '@/services/retroService';
import { retroFolderService, type RetroFolder } from '@/services/retroFolderService';
import { useRetroPermission } from '@/hooks/useRetroPermission';
import type { RetroProjectDetail } from '@/types/retroProject';

const RetroList: React.FC = () => {
  // const [searchParams] = useSearchParams();
  const { projectId, folderId } = useParams<{ projectId: string; folderId?: string }>();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 상태 관리
  const [projectInfo, setProjectInfo] = useState<RetroProjectDetail | null>(null);
  const [folderInfo, setFolderInfo] = useState<RetroFolder | null>(null);
  const [retroList, setRetroList] = useState<RetroItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isTeamProject, setIsTeamProject] = useState<boolean | null>(null);
  const [isProjectMenuOpen, setIsProjectMenuOpen] = useState(false);
  const [isFolderMenuOpen, setIsFolderMenuOpen] = useState(false);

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
      // 설정 버튼이나 드롭다운 메뉴 내부 클릭은 무시
      if (target.closest('.settings-menu') || target.closest('.dropdown-menu')) {
        return;
      }
      setIsProjectMenuOpen(false);
      setIsFolderMenuOpen(false);
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  // 데이터 로드
  useEffect(() => {
    if (!projectId) {
      showToast('error', '프로젝트 ID가 없습니다');
      navigate('/retro-projects');
      return;
    }

    loadAllData();
  }, [projectId, folderId]);

  const loadAllData = async () => {
    try {
      setIsLoading(true);
      // 1. 프로젝트 정보 로드
      await fetchProjectInfo();
      // 2. 회고 목록 로드
      await fetchRetroList();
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

  // 권한 정보로 팀/개인 프로젝트 구별
  useEffect(() => {
    if (projectPermissions) {
      // canManageFolders가 true면 팀 프로젝트, false면 개인 프로젝트
      const isTeam = projectPermissions.canManageFolders;
      setIsTeamProject(isTeam);
    }
  }, [projectPermissions]);

  // 폴더 목록 가져오기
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

  // 회고 목록 가져오기
  const fetchRetroList = async () => {
    try {
      const response = await retroService.list(
        Number(projectId), 
        folderId ? Number(folderId) : undefined
      );
      
      setRetroList(response.data);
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

  // 뒤로가기
  const handleGoBack = () => {
    if (isTeamProject) {
      // 팀 프로젝트 → 폴더 목록으로
      navigate(`/retro-projects/${projectId}/folders`);
    } else {
      // 개인 프로젝트 → 프로젝트 목록으로
      navigate('/retro-projects');
    }
  };

  // 회고 생성 페이지로 이동
  const handleCreateRetro = () => {
    // 권한 확인: 회고 관리 권한이 있어야 생성 가능
    if (!projectPermissions?.canManageRetros) {
      showToast('warning', '회고를 생성할 권한이 없습니다');
      return;
    }

    if (isTeamProject) {
      // 팀 프로젝트 폴더 내 회고 생성
      navigate(`/retro-projects/${projectId}/folders/${folderId}/retros/create`);
    } else {
      // 개인 프로젝트 회고 생성
      navigate(`/retro-projects/${projectId}/retros/create`);
    }
  };

  // 프로젝트 수정 페이지로 이동
  const handleEditProject = () => {
    navigate(`/retro-projects/${projectId}/edit`);
  };

  // 프로젝트 삭제 처리
  const handleDeleteProject = async () => {
    if (!confirm('정말로 이 프로젝트를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      return;
    }

    try {
      await retroProjectService.remove(Number(projectId));
      showToast('success', '프로젝트가 삭제되었습니다');
      navigate('/retro-projects');
    } catch (error) {
      console.error('프로젝트 삭제 실패:', error);
      showToast('error', '프로젝트 삭제에 실패했습니다');
    }
  };

  // 폴더 수정 페이지로 이동
  const handleEditFolder = () => {
    console.log('폴더 수정 버튼 클릭됨');
    console.log('projectId:', projectId);
    console.log('folderId:', folderId);
    
    if (!projectId || !folderId) {
      console.error('projectId 또는 folderId가 없습니다');
      showToast('error', '폴더 정보를 찾을 수 없습니다');
      return;
    }
    
    const editUrl = `/retro-projects/${projectId}/folders/${folderId}/edit`;
    console.log('이동할 URL:', editUrl);
    
    navigate(editUrl, {
      state: { from: 'retroList' }
    });
  };

  // 폴더 삭제 처리
  const handleDeleteFolder = async () => {
    if (!confirm('정말로 이 폴더를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      return;
    }

    try {
      await retroFolderService.remove(Number(folderId));
      showToast('success', '폴더가 삭제되었습니다');
      navigate(`/retro-projects/${projectId}/folders`);
    } catch (error) {
      console.error('폴더 삭제 실패:', error);
      showToast('error', '폴더 삭제에 실패했습니다');
    }
  };

  // 회고 상세 페이지로 이동
  const handleRetroClick = (retroId: number) => {
    if (isTeamProject) {
      // 팀 프로젝트 폴더 내 회고 상세
      navigate(`/retro-projects/${projectId}/folders/${folderId}/retros/${retroId}`);
    } else {
      // 개인 프로젝트 회고 상세
      navigate(`/retro-projects/${projectId}/retros/${retroId}`);
    }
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

  if (isLoading || isPermissionLoading) {
    return <LoadingScreen type='initial' />;
  }

  const pageTitle = (() => {
    if (isTeamProject) {
      return `${folderInfo?.title || '폴더'} 회고 목록`;
    } else {
      return `${projectInfo?.title || '프로젝트'} 회고 목록`;
    }
  })();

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
                       ? `${folderInfo?.title} 폴더의 회고를 확인하세요.`
                       : `${projectInfo?.title} 프로젝트의 모든 회고를 확인하세요.`}
                   </p>
                </div>
              </div>

              {/* 회고 생성 버튼과 프로젝트 관리 메뉴 */}
              <div className='flex items-center gap-3'>
                {projectPermissions?.canManageRetros && (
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
                
                                   {/* 개인 프로젝트일 때만 프로젝트 관리 메뉴 표시 */}
                  {!isTeamProject && projectPermissions?.canManageProject && (
                                         <div className='relative settings-menu'>
                       <Button
                         variant='icon'
                         size='lg'
                         onClick={() => {
                           setIsProjectMenuOpen(!isProjectMenuOpen);
                         }}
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
                              handleEditProject();
                            }}
                            className='w-full px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2'
                          >
                            <IoPencil className='w-4 h-4' />
                            프로젝트 수정
                          </button>
                          <div className='border-t border-gray-200 my-1'></div>
                          <button
                            onClick={() => {
                              setIsProjectMenuOpen(false);
                              handleDeleteProject();
                            }}
                            className='w-full px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2'
                          >
                            <IoTrash className='w-4 h-4' />
                            프로젝트 삭제
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 팀 프로젝트의 폴더 내에서만 폴더 관리 메뉴 표시 */}
                  {isTeamProject && folderId && projectPermissions?.canManageFolders && (
                                         <div className='relative settings-menu'>
                       <Button
                         variant='icon'
                         size='lg'
                         onClick={() => {
                           setIsFolderMenuOpen(!isFolderMenuOpen);
                         }}
                         className='flex items-center gap-1 text-gray-400 hover:text-gray-600'
                         
                       >
                         <IoSettings className='w-7 h-7' />
                       </Button>
                       
                       {/* 드롭다운 메뉴 */}
                       {isFolderMenuOpen && (
                         <div className='absolute right-0 top-12 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20 min-w-[180px] dropdown-menu'>
                          <button
                            onClick={() => {
                              setIsFolderMenuOpen(false);
                              handleEditFolder();
                            }}
                            className='w-full px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2'
                          >
                            <IoPencil className='w-4 h-4' />
                            폴더 수정
                          </button>
                          <div className='border-t border-gray-200 my-1'></div>
                          <button
                            onClick={() => {
                              setIsFolderMenuOpen(false);
                              handleDeleteFolder();
                            }}
                            className='w-full px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2'
                          >
                            <IoTrash className='w-4 h-4' />
                            폴더 삭제
                          </button>
                        </div>
                      )}
                    </div>
                  )}
              </div>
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
                {projectPermissions?.canManageRetros && (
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
            {isTeamProject && !projectPermissions?.canManageRetros && (
               <div className='mt-6 bg-base-muted-30 p-4 rounded-lg'>
                 <div className='flex items-start gap-3'>
                   <span className='text-base-muted'>ℹ️</span>
                   <div>
                     <h3 className='font-medium text-base-foreground mb-1'>
                       팀 프로젝트 회고 안내
                     </h3>
                     <p className='text-sm text-base-muted'>
                       팀 프로젝트에서는 회고 관리 권한이 있는 사용자만 회고를 생성할 수
                       있습니다. 프로젝트 관리자에게 문의하여 회고 작성을 요청하세요.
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
