import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoAdd, IoPencil, IoTrash, IoSettings } from 'react-icons/io5';
import { IoArrowBack } from 'react-icons/io5';
import RetroFolders from '@/components/retro/common/RetroFolders';
import { Toast } from '@/components/retro/common/Toast';
import { NetworkStatus } from '@/components/retro/common/NetworkStatus';
import ConfirmModal from '@/components/organisms/ConfirmModal';

import { retroProjectService } from '@/services/retroProjectService';
import { retroFolderService } from '@/services/retroFolderService';
import { useRetroPermission } from '@/hooks/useRetroPermission';
import type { RetroProjectDetail } from '@/types/retroProject';
import type { ToastState, RetroFolder } from '@/types/retro';

// 타입 정의는 서비스에서 import

const RetroFolderList: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 상태 관리
  const [projectInfo, setProjectInfo] = useState<RetroProjectDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // 에러 및 토스트
  const [toast, setToast] = useState<ToastState | null>(null);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    folder: RetroFolder | null;
  }>({ isOpen: false, folder: null });
  const [deleteProjectModal, setDeleteProjectModal] = useState<{
    isOpen: boolean;
    project: RetroProjectDetail | null;
  }>({ isOpen: false, project: null });
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [sortOrder, setSortOrder] = useState<'latest' | 'oldest'>('latest');


  const showToast = (
    type: 'success' | 'error' | 'warning' | 'info',
    message: string
  ) => {
    setToast({ type, message });
  };

  // 권한 체크 훅 사용 (폴더 관리 권한 필요)
  const { permissions: projectPermissions, isLoading: isPermissionLoading } = useRetroPermission({
    retroProjectId: parseInt(projectId || '0'),
    requiredPermissions: { canManageFolders: true },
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

  // 외부 클릭 시 프로젝트 메뉴 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // 설정 버튼이나 드롭다운 메뉴 내부 클릭은 무시
      if (target.closest('.settings-menu') || target.closest('.dropdown-menu')) {
        return;
      }
      setProjectMenuOpen(false);
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  // 프로젝트 정보 및 권한 확인
  useEffect(() => {
    if (!projectId) {
      showToast('error', '프로젝트 ID가 없습니다');
      navigate('/retro-projects');
      return;
    }

    loadProjectData();
  }, [projectId, navigate]);

  const loadProjectData = async () => {
    try {
      setIsLoading(true);
      await fetchProjectInfo();
    } catch (error) {
      console.error('프로젝트 데이터 로드 실패:', error);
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
      navigate('/retro-projects');
    }
  };

  // 뒤로가기
  const handleGoBack = () => {
    navigate('/retro-projects');
  };

  // 회고 폴더 생성 페이지로 이동
  const handleCreateRetroFolder = () => {
    navigate(`/retro-projects/${projectId}/folders/create`);
  };

  // 폴더 수정 핸들러
  const handleEditFolder = (folder: RetroFolder) => {
    console.log('폴더 수정 버튼 클릭됨 (폴더 목록에서)');
    console.log('projectId:', projectId);
    console.log('folder.retroFolderId:', folder.retroFolderId);
    
    if (!projectId || !folder.retroFolderId) {
      console.error('projectId 또는 folder.retroFolderId가 없습니다');
      showToast('error', '폴더 정보를 찾을 수 없습니다');
      return;
    }
    
    const editUrl = `/retro-projects/${projectId}/folders/${folder.retroFolderId}/edit`;
    console.log('이동할 URL:', editUrl);
    
    navigate(editUrl, {
      state: { from: 'folderList' }
    });
  };

  // 폴더 삭제 핸들러
  const handleDeleteFolder = (folder: RetroFolder) => {
    setDeleteModal({ isOpen: true, folder });
  };

  // 폴더 삭제 확인 핸들러
  const handleConfirmDelete = async () => {
    if (!deleteModal.folder) return;

    try {
      await retroFolderService.remove(deleteModal.folder.retroFolderId);
      
      // 성공 메시지 표시
      showToast('success', '폴더가 삭제되었습니다.');
      
      // 모달 닫기
      setDeleteModal({ isOpen: false, folder: null });
      
      // 페이지 새로고침 (폴더 목록 업데이트)
      window.location.reload();
    } catch (error) {
      console.error('폴더 삭제 실패:', error);
      showToast('error', '폴더 삭제에 실패했습니다.');
    }
  };

  // 프로젝트 삭제 확인 핸들러
  const handleConfirmProjectDelete = async () => {
    if (!deleteProjectModal.project) return;

    try {
      await retroProjectService.remove(deleteProjectModal.project.retroProjectId);
      
      // 성공 메시지 표시
      showToast('success', '프로젝트가 삭제되었습니다.');
      
      // 모달 닫기
      setDeleteProjectModal({ isOpen: false, project: null });
      
      // 프로젝트 목록 페이지로 이동
      navigate('/retro-projects');
    } catch (error) {
      console.error('프로젝트 삭제 실패:', error);
      showToast('error', '프로젝트 삭제에 실패했습니다.');
    }
  };

  if (isLoading || isPermissionLoading) {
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
        title={`${projectInfo?.title || '프로젝트'} 회고 프로젝트 | Loggle`}
        description={`${projectInfo?.title || '프로젝트'} 회고 프로젝트의 폴더 목록을 확인하세요.`}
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
                     {projectInfo?.title || '프로젝트'} 회고 프로젝트
                   </h1>
                   <p className='text-base-muted mt-1'>
                     {projectInfo?.title || '프로젝트'} 회고 프로젝트의 폴더 목록을 확인하세요.
                   </p>
                 </div>
              </div>

               {/* 관리자 버튼들 */}
               {projectPermissions?.canManageFolders && (
                 <div className='flex items-center gap-3'>
                 {/* 초대코드 생성 버튼 */}
                    <Button
                      size='md'
                      color='primary'
                      onClick={() => {/* TODO: 초대코드 생성 기능 */}}
                      disabled={!isOnline}
                      className='flex items-center gap-2'
                    >
                      🔗 초대코드 생성
                    </Button>
                   
                    {/* 회고 폴더 생성 버튼 */}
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
                   
                   {/* 프로젝트 관리 메뉴 */}
                                         <div className='relative settings-menu'>
                       <Button
                         variant='icon'
                         size='lg'
                         onClick={() => {
                           setProjectMenuOpen(!projectMenuOpen);
                         }}
                         className='flex items-center gap-1'
                         
                       >
                         <IoSettings className='w-7 h-7' />
                       </Button>
                     
                       {/* 드롭다운 메뉴 */}
                       {projectMenuOpen && (
                        <div className='absolute right-0 top-12 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20 min-w-[180px] dropdown-menu'>
                          <button
                            onClick={() => {
                              setProjectMenuOpen(false);
                              {/* TODO: 팀원 관리 기능 */};
                            }}
                            className='w-full px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2'
                          >
                            👥 팀원 관리
                          </button>
                          <div className='border-t border-gray-200 my-1'></div>
                          <button
                            onClick={() => {
                              setProjectMenuOpen(false);
                              navigate(`/retro-projects/${projectId}/edit`, {
                                state: { from: 'folderList' }
                              });
                            }}
                            className='w-full px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2'
                          >
                            <IoPencil className='w-4 h-4' />
                            프로젝트 수정
                          </button>
                          <div className='border-t border-gray-200 my-1'></div>
                          <button
                            onClick={() => {
                              setProjectMenuOpen(false);
                              setDeleteProjectModal({ isOpen: true, project: projectInfo });
                            }}
                            className='w-full px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2'
                          >
                            <IoTrash className='w-4 h-4' />
                            프로젝트 삭제
                          </button>
                          
                        </div>
                      )}
                   </div>
                 </div>
               )}
            </div>
          </div>

          

            {/* 회고 폴더 목록 */}
            <div className='bg-base-white rounded-xl p-6 shadow-sm'>
              <div className='mb-6'>
                <div className='flex items-center justify-between mb-2'>
                  <h2 className='text-lg font-semibold text-base-foreground'>
                    회고 폴더 목록
                  </h2>
                  <div className='flex rounded-full bg-gray-100 p-1 text-sm font-medium'>
                     <Button
                       variant="toggle"
                       onClick={() => setSortOrder('latest')}
                       active={sortOrder === 'latest'}
                     >
                       최신순
                     </Button>
                     <Button
                       variant="toggle"
                       onClick={() => setSortOrder('oldest')}
                       active={sortOrder === 'oldest'}
                     >
                       오래된순
                     </Button>
                   </div>
                </div>
                <p className='text-sm text-base-muted'>
                  생성된 회고 폴더를 선택하여 팀 회고를 확인하고 참여하세요.
                </p>
              </div>

              {/* RetroFolders 컴포넌트 사용 */}
              <RetroFolders 
                retroProjectId={parseInt(projectId || '0')}
                onEdit={handleEditFolder}
                onDelete={handleDeleteFolder}
                canManage={projectPermissions?.canManageFolders}
                sortOrder={sortOrder}
              />

             {/* 관리자 안내 (권한이 없는 경우) */}
             {!projectPermissions?.canManageFolders && (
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

        </div>
      </div>

       {/* 폴더 삭제 확인 모달 */}
       <ConfirmModal
         isOpen={deleteModal.isOpen}
         onClose={() => setDeleteModal({ isOpen: false, folder: null })}
         onConfirm={handleConfirmDelete}
         title="폴더 삭제"
         message={`"${deleteModal.folder?.title}" 폴더를 삭제하시겠습니까?\n\n이 작업은 되돌릴 수 없으며, 폴더 내의 모든 회고도 함께 삭제됩니다.`}
         confirmText="삭제"
         cancelText="취소"
         confirmColor="muted"
         confirmHoverColor="red"
       />

       {/* 프로젝트 삭제 확인 모달 */}
       <ConfirmModal
         isOpen={deleteProjectModal.isOpen}
         onClose={() => setDeleteProjectModal({ isOpen: false, project: null })}
         onConfirm={handleConfirmProjectDelete}
         title="프로젝트 삭제"
         message={`"${deleteProjectModal.project?.title}" 프로젝트를 삭제하시겠습니까?\n\n이 작업은 되돌릴 수 없으며, 프로젝트 내의 모든 폴더와 회고도 함께 삭제됩니다.`}
         confirmText="삭제"
         cancelText="취소"
         confirmColor="muted"
         confirmHoverColor="red"
       />


    </>
  );
};

export default RetroFolderList;
