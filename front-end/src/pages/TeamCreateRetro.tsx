import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoArrowBack } from 'react-icons/io5';
import ConfirmModal from '@/components/organisms/ConfirmModal';
import { retroService } from '@/services/retroService';
import { retroProjectService } from '@/services/retroProjectService';
import { retroFolderService } from '@/services/retroFolderService';
import { useRetroPermission } from '@/hooks/useRetroPermission';

// 공통 컴포넌트 import
import { toast } from 'react-toastify';
import { NetworkStatus } from '@/components/retro/common/NetworkStatus';
import { RetroProgress } from '@/components/retro/common/RetroProgress';
import DevlogSelectModal from '@/components/organisms/DevlogSelectModal';
import { RetroContentEditor } from '@/components/retro/common/RetroContentEditor';

import type {
  RetroTemplate,
  Devlog,
  ConfirmModalState,
  AIRetroContent,
} from '@/types/retro';
import type { RetroProjectDetail } from '@/types/retroProject';
import type { RetroFolder } from '@/services/retroFolderService';

const TeamCreateRetro: React.FC = () => {
  const navigate = useNavigate();
  const { projectId, folderId } = useParams<{
    projectId: string;
    folderId: string;
  }>();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 기본 정보
  const [selectedDevlogIds, setSelectedDevlogIds] = useState<number[]>([]);
  const [selectedDevlogProjectId, setSelectedDevlogProjectId] = useState<number | null>(null);
  const [folderTemplate, setFolderTemplate] = useState<RetroTemplate>('kpt');
  const retroProjectId = parseInt(projectId || '1');
  const retroFolderId = parseInt(folderId || '1');

  // AI 생성된 회고 내용
  const [aiRetroContent, setAiRetroContent] = useState<AIRetroContent | null>(
    null
  );

  // 상태 관리
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [isLoadingTemplate, setIsLoadingTemplate] = useState(false);
  const [isDevlogModalOpen, setIsDevlogModalOpen] = useState(false);
  const [devlogs, setDevlogs] = useState<Devlog[]>([]);
  const [devlogProjects, setDevlogProjects] = useState<Array<{projectId: number; title: string; description?: string}>>([]);
  const [step, setStep] = useState<'setup' | 'generated' | 'editing'>('setup');
  
  // 프로젝트 및 폴더 정보
  const [projectInfo, setProjectInfo] = useState<RetroProjectDetail | null>(null);
  const [folderInfo, setFolderInfo] = useState<RetroFolder | null>(null);

  // 권한 체크 훅 사용 (회고 생성 권한 필요)
  const { isLoading: isPermissionLoading } = useRetroPermission({
    retroProjectId,
    requiredPermissions: { canManageRetros: true },
    redirectTo: `/retro-projects/${projectId}/folders/${folderId}/retros`,
  });

  // 확인 모달
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // 네트워크 상태 감지
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('네트워크가 다시 연결되었습니다');
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.warning('네트워크 연결이 끊어졌습니다');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // 페이지 이탈 시 경고
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (selectedDevlogIds.length > 0) {
        e.preventDefault();
        e.returnValue = '작성 중인 내용이 있습니다. 정말 나가시겠습니까?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [selectedDevlogIds]);

  // 초기 데이터 로드
  useEffect(() => {
    loadInitialData();
  }, [retroProjectId, retroFolderId]);

  // 초기 데이터 로드 (프로젝트, 폴더, 템플릿 정보)
  const loadInitialData = async () => {
    setIsLoadingTemplate(true);
    try {
      // 1. 프로젝트 정보 조회
      const projectData = await retroProjectService.detail(retroProjectId);
      setProjectInfo(projectData);
      
      // 2. 폴더 정보 조회
      const folderData = await retroFolderService.detail(retroFolderId);
      setFolderInfo(folderData);
      
      // 3. 폴더 템플릿 조회
      const templateResponse = await retroService.getTemplates(
        retroProjectId,
        retroFolderId
      );
      setFolderTemplate(templateResponse.template as RetroTemplate);
      
    } catch (error) {
      console.error('초기 데이터 로드 실패:', error);
      toast.error('프로젝트 또는 폴더 정보를 불러올 수 없습니다');
      // 기본값으로 폴백
      setFolderTemplate('kpt');
    } finally {
      setIsLoadingTemplate(false);
    }
  };

  // 개발일지 모달 열릴 때 데이터 로드
  useEffect(() => {
    if (isDevlogModalOpen) {
      fetchDevlogProjects();
    }
  }, [isDevlogModalOpen]);

  // 선택된 프로젝트가 변경될 때 개발일지 목록 업데이트
  useEffect(() => {
    if (isDevlogModalOpen && selectedDevlogProjectId) {
      fetchDevlogs();
    }
  }, [selectedDevlogProjectId, isDevlogModalOpen]);

  const showConfirmModal = (
    title: string,
    message: string,
    onConfirm: () => void
  ) => {
    setConfirmModal({ isOpen: true, title, message, onConfirm });
  };


  // 개발일지 프로젝트 목록 불러오기
  const fetchDevlogProjects = async () => {
    try {
      const response = await retroService.getDevlogProjects();
      
      // API 응답 구조에 맞게 매핑
      const mappedProjects = (response.data || []).map((project: any) => ({
        projectId: project.projectId || project.devlogProjectId,
        title: project.title,
        description: project.description
      }));
      
      setDevlogProjects(mappedProjects);
    } catch (error) {
      console.error('개발일지 프로젝트 목록 로드 실패:', error);
      toast.error('개발일지 프로젝트 목록을 불러올 수 없습니다');
    }
  };

  // 개발일지 목록 불러오기
  const fetchDevlogs = async () => {
    if (!selectedDevlogProjectId) {
      setDevlogs([]);
      return;
    }
    
    try {
      const devlogList = await retroService.fetchDevlogsByProject(selectedDevlogProjectId);
      
      // 개발일지 데이터 구조 확인 및 매핑
      const mappedDevlogs = (devlogList || []).map((devlog: any) => ({
        id: devlog.id || devlog.devlogId || devlog.devlog_id,
        title: devlog.title,
        tags: devlog.tags || [],
        createdAt: devlog.createdAt || devlog.created_at || devlog.createdDate || ''
      }));

      setDevlogs(mappedDevlogs);
    } catch (error) {
      console.error('개발일지 목록 로드 실패:', error);
      toast.error('개발일지를 불러올 수 없습니다');
    }
  };

  // AI 회고 초안 생성 (팀 프로젝트용)
  const generateAIRetro = async () => {
    if (!isOnline || selectedDevlogIds.length === 0) {
      toast.warning('개발일지를 선택해주세요');
      return;
    }

    // null 값 필터링 및 디버깅
    const validDevlogIds = selectedDevlogIds.filter(id => id !== null && id !== undefined);
    // console.log('원본 selectedDevlogIds:', selectedDevlogIds);
    // console.log('필터링된 validDevlogIds:', validDevlogIds);
    
    if (validDevlogIds.length === 0) {
      toast.warning('유효한 개발일지를 선택해주세요');
      return;
    }

    setIsLoadingAI(true);
    try {
      const request = {
        retroProjectId,
        retroFolderId,
        devlogIds: validDevlogIds,
      };

      const response = await retroService.generateAIRetro(request);
      console.log('AI 회고 생성 응답:', response);
      console.log('AI 회고 content:', response.content);
      console.log('템플릿:', folderTemplate);
      setAiRetroContent(response.content);
      setStep('generated');
      toast.success('AI 회고 초안이 생성되었습니다! 🎉');
    } catch (error) {
      toast.error('AI 회고 생성에 실패했습니다');
    } finally {
      setIsLoadingAI(false);
    }
  };

  // 팀 회고 저장
  const handleSaveRetro = async () => {
    if (!aiRetroContent || isSubmitting) return;

    if (!isOnline) {
      toast.warning('네트워크 연결을 확인해주세요');
      return;
    }

    setIsSubmitting(true);
    try {
      const request = {
        retroProjectId,
        retroFolderId,
        content: aiRetroContent,
      };

      await retroService.saveRetro(request);
      toast.success('회고가 저장되었습니다! 🎉');
      navigate(`/retro-projects/${projectId}/folders/${folderId}/retros`);
    } catch (error) {
      toast.error('회고 저장에 실패했습니다');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (selectedDevlogIds.length > 0) {
      showConfirmModal(
        '작성 취소',
        '작성 중인 내용이 있습니다. 정말 나가시겠습니까?',
        () => {
          setConfirmModal((prev) => ({ ...prev, isOpen: false }));
          toast.info('회고 작성이 취소되었습니다');
          navigate(`/retro-projects/${projectId}/folders/${folderId}/retros`);
        }
      );
    } else {
      navigate(`/retro-projects/${projectId}/folders/${folderId}/retros`);
    }
  };

  // 회고 내용 수정
  const handleContentChange = (field: string, value: string) => {
    setAiRetroContent((prev) => {
      if (!prev) return prev;
      return { ...prev, [field]: value } as AIRetroContent;
    });
  };

  // 템플릿 표시를 위한 라벨
  const getTemplateLabel = (template: RetroTemplate) => {
    const templates = {
      kpt: 'kpt (keep, problem, try)',
      til: 'til (today i learned)',
      css: 'css (continue, stop, start)',
      NONE: '자유형',
    };
    return templates[template] || template;
  };

  if (isLoadingTemplate || isPermissionLoading) {
    return <LoadingScreen type='initial' />;
  }

  return (
    <>
      {isLoadingAI && <LoadingScreen type='initial' />}

      <NetworkStatus />



      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText='나가기'
        cancelText='계속 작성'
        confirmColor='primary'
      />



      <SEO title='팀 회고 작성 | Loggle' description='팀 회고를 작성하세요.' />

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

        {/* 메인 컨텐츠 영역 */}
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
                  onClick={handleCancel}
                  className='p-2 hover:bg-transparent rounded-lg transition-colors'
                >
                  <IoArrowBack className='w-5 h-5 text-base-muted' />
                </button>
                <div>
                  <h1 className='text-2xl font-bold text-base-foreground'>
                    팀 회고 작성하기
                  </h1>
                  <p className='text-base-muted mt-1'>
                    팀과 함께 성장해보세요.
                  </p>
                </div>
              </div>

              <div className='flex items-center gap-3'>
                {step === 'setup' && (
                  <Button
                    size='md'
                    color='primary'
                    onClick={generateAIRetro}
                    disabled={isLoadingAI || selectedDevlogIds.length === 0}
                  >
                    🤖 AI 회고 생성
                  </Button>
                )}

                {step === 'generated' && (
                  <Button
                    size='md'
                    color='primary'
                    onClick={handleSaveRetro}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? '저장 중...' : '회고 저장'}
                  </Button>
                )}

                <Button size='md' color='muted' onClick={handleCancel}>
                  취소
                </Button>
              </div>
            </div>
          </div>

          {/* 진행 단계 표시 */}
          <RetroProgress currentStep={step} />

          {/* 메인 폼 */}
          <div className='bg-base-white rounded-xl p-6 shadow-sm'>
                         {step === 'setup' && (
               <div className='space-y-6'>
                 {/* 폴더 정보 */}
                 <div>
                   <label className='block text-base font-medium text-base-foreground mb-4'>
                     위치 정보
                   </label>
                   <div className='p-4 border border-base-muted rounded-lg bg-base-muted-30'>
                     <div className='space-y-3'>
                       <div className='flex items-center justify-between'>
                         <div className='flex-1'>
                           <div className='text-sm text-base-muted mb-1'>
                             회고 프로젝트
                           </div>
                           <div className='font-medium text-base-foreground'>
                             {projectInfo?.title || `프로젝트 ${retroProjectId}`}
                           </div>
                         </div>
                         
                         <div className='flex items-center gap-2 text-base-muted mx-4'>
                           <span>→</span>
                         </div>
                         
                         <div className='flex-1'>
                           <div className='text-sm text-base-muted mb-1'>
                             회고 폴더
                           </div>
                           <div className='font-medium text-base-foreground'>
                             {folderInfo?.title || `폴더 ${retroFolderId}`}
                           </div>
                         </div>
                       </div>
                       
                       {folderInfo?.description && (
                         <div className='pt-2 border-t border-base-muted'>
                           <p className='text-sm text-base-muted'>
                             회고 폴더 상세설명 : {folderInfo.description}
                           </p>
                         </div>
                       )}
                       
                       <div className='pt-3 border-t border-base-muted'>
                         <div className='flex items-start gap-2'>
                            <p className='text-sm text-base-muted mt-1'>
                              회고 제목은 "{'{'}닉네임{'}'}의 회고" 형태로 자동 생성됩니다
                            </p>
                         </div>
                       </div>
                     </div>
                   </div>
                 </div>

                  {/* 관리자가 설정한 템플릿 표시 */}
                  <div>
                    <label className='block text-base font-medium text-base-foreground mb-4'>
                      회고 템플릿
                    </label>
                    <div className='p-4 border border-base-muted rounded-lg bg-blue-50'>
                      <div className='flex items-center'>
                        <div className='w-5 h-5 rounded-full border-2 border-primary bg-primary mr-3'>
                          <div className='w-full h-full rounded-full bg-white scale-[0.4]'></div>
                        </div>
                        <div>
                          <h3 className='font-medium text-base-foreground'>
                            {getTemplateLabel(folderTemplate)}
                          </h3>
                          <p className='text-sm text-base-muted'>
                            관리자가 설정한 템플릿입니다 (수정 불가)
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className='mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg'>
                      <p className='text-sm text-yellow-700'>
                        <strong>📝 안내:</strong> 폴더 생성 후에는 템플릿을 수정할 수 없습니다. 
                        기존 회고의 일관성을 유지하기 위해 템플릿 변경이 제한됩니다.
                      </p>
                    </div>
                  </div>

                {/* 개발일지 선택 */}
                <div>
                  <label className='block text-base font-medium text-base-foreground mb-4'>
                    개발일지 선택
                  </label>
                  <div className='flex items-center justify-between p-4 border border-base-muted rounded-lg'>
                    <div>
                      <p className='text-base-foreground'>
                        {selectedDevlogIds.length === 0
                          ? '선택된 개발일지가 없습니다'
                          : `${selectedDevlogIds.length}개의 개발일지가 선택되었습니다`}
                      </p>
                      <p className='text-sm text-base-muted mt-1'>
                        회고에 포함할 개발일지를 선택하세요
                      </p>
                    </div>
                    <Button
                      color='primary'
                      onClick={() => setIsDevlogModalOpen(true)}
                    >
                      개발일지 선택
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {step === 'generated' && aiRetroContent && (
              <div className='space-y-6'>
                <div>
                  <h2 className='text-lg font-semibold text-base-foreground mb-4'>
                    AI가 생성한 회고 내용을 확인하고 수정하세요
                  </h2>
                  <RetroContentEditor
                    template={folderTemplate}
                    content={aiRetroContent}
                    onContentChange={handleContentChange}
                  />
                </div>

                {/* 최종 확인을 위한 요약 */}
                <div className='bg-base-muted-30 p-4 rounded-lg'>
                  <h3 className='font-medium text-base-foreground mb-2'>
                    회고 요약
                  </h3>
                                     <div className='space-y-2 text-sm'>
                     <p>
                       <span className='font-medium'>프로젝트:</span>{' '}
                       {projectInfo?.title || `프로젝트 ${retroProjectId}`}
                     </p>
                     <p>
                       <span className='font-medium'>폴더:</span>{' '}
                       {folderInfo?.title || `폴더 ${retroFolderId}`}
                     </p>
                     <p>
                       <span className='font-medium'>템플릿:</span>{' '}
                       {getTemplateLabel(folderTemplate)}
                     </p>
                     <p>
                       <span className='font-medium'>선택된 개발일지:</span>{' '}
                       {selectedDevlogIds.length}개
                     </p>
                     <p>
                       <span className='font-medium'>제목:</span> 자동 생성 ("
                       {'{'}닉네임{'}'}의 회고")
                     </p>
                   </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 개발일지 선택 모달 */}
      <DevlogSelectModal
        isOpen={isDevlogModalOpen}
        onClose={() => setIsDevlogModalOpen(false)}
        isTeamMode={true}
        devlogProjects={devlogProjects}
        selectedDevlogProjectId={selectedDevlogProjectId}
        setSelectedDevlogProjectId={setSelectedDevlogProjectId}
        devlogs={devlogs}
        selectedDevlogIds={selectedDevlogIds}
        setSelectedDevlogIds={setSelectedDevlogIds}
        onConfirm={() => {
          // 모달 닫기만 처리 (onClose에서 처리됨)
        }}
      />
    </>
  );
};

export default TeamCreateRetro;
