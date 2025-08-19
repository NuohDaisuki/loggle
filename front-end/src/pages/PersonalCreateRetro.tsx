import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoArrowBack } from 'react-icons/io5';
import ConfirmModal from '@/components/organisms/ConfirmModal';
import { retroService } from '@/services/retroService';
import { retroProjectService } from '@/services/retroProjectService';
import { devlogSelectionService } from '@/services/devlogSelectionService';
// import { useRetroPermission } from '@/hooks/useRetroPermission';

// 공통 컴포넌트
import { NetworkStatus } from '@/components/retro/common/NetworkStatus';
import { RetroProgress } from '@/components/retro/common/RetroProgress';
import { RetroContentEditor } from '@/components/retro/common/RetroContentEditor';
import { toast } from 'react-toastify';

import type {
  RetroTemplate,
  RetroTemplateOption,
  ConfirmModalState,
  AIRetroContent,
  DevlogForSelection,
} from '@/types/retro';
import DevlogSelectModal from '@/components/organisms/DevlogSelectModal';

const PersonalCreateRetro: React.FC = () => {
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId: string }>();
  const retroProjectId = parseInt(projectId || '1');
  const [isDevlogModalOpen, setIsDevlogModalOpen] = useState(false);

  // 상태
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTemplate, setSelectedTemplate] =
    useState<RetroTemplate>('kpt');

  const [devlogs, setDevlogs] = useState<DevlogForSelection[]>([]);
  const [selectedDevlogIds, setSelectedDevlogIds] = useState<number[]>([]);
  // const [devlogProjectId, setDevlogProjectId] = useState<number | null>(null);

  const [aiRetroContent, setAiRetroContent] = useState<AIRetroContent | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [step, setStep] = useState<'setup' | 'generated' | 'editing'>('setup');

  // 알림/모달/네트워크 상태
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // 권한 체크
  // const { isLoading: isPermissionLoading } = useRetroPermission({
  //   retroProjectId,
  //   requiredPermissions: { canManageRetros: true },
  //   redirectTo: `/retro-projects/${projectId}/retros`,
  // });

  // 템플릿 옵션
  const templates: RetroTemplateOption[] = [
    {
      value: 'kpt',
      label: 'KPT',
      description: 'Keep, Problem, Try 형식으로 회고',
    },
    {
      value: 'til',
      label: 'TIL',
      description: 'Today I Learned 형식으로 회고',
    },
    {
      value: 'css',
      label: 'CSS',
      description: 'Continue, Stop, Start 형식으로 회고',
    },
    { value: 'NONE', label: '자유형', description: '자유로운 형식으로 회고' },
  ];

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

  // 페이지 이탈 경고
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (title.trim() || description.trim() || selectedDevlogIds.length > 0) {
        e.preventDefault();
        e.returnValue = '작성 중인 내용이 있습니다. 정말 나가시겠습니까?';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [title, description, selectedDevlogIds]);

  // 회고 프로젝트 정보 로드 및 해당 프로젝트의 개발일지 목록 로드
  useEffect(() => {
    const loadRetroProjectAndDevlogs = async () => {
      try {
        // 1. 회고 프로젝트 정보 가져오기
        const retroProject = await retroProjectService.detail(retroProjectId);
        const projectDevlogId = retroProject.devlogProjectId;
        
        if (!projectDevlogId) {
          toast.error('이 회고 프로젝트에 연결된 개발일지 프로젝트가 없습니다.');
          return;
        }
        
        // setDevlogProjectId(projectDevlogId);
        
        // 2. 해당 프로젝트의 개발일지 목록 가져오기
        const devlogsRes = await devlogSelectionService.getDevlogsByProject(projectDevlogId);
        const mapped: DevlogForSelection[] = devlogsRes.data.map((d) => ({
          id: d.devlogId,
          title: d.title,
          tags: d.tags,
          createdAt: d.createdAt,
        }));
        
        setDevlogs(mapped);
      } catch (error) {
        toast.error('회고 프로젝트 정보를 불러오지 못했습니다.');
      }
    };
    
    loadRetroProjectAndDevlogs();
  }, [retroProjectId]);

  /// AI 회고 초안 생성
  const generateDraft = async () => {
    if (!isOnline || selectedDevlogIds.length === 0) {
      toast.warning('개발일지를 선택해주세요');
      return;
    }
    setIsLoadingAI(true);
    try {
      const request = {
        retroProjectId,
        template: selectedTemplate,
        devlogIds: selectedDevlogIds,
      };
      const { content } = await retroService.generateDraft(request); // ✅ 개인용 메서드
      setAiRetroContent(content);
      setStep('generated');
      toast.success('AI 회고 초안이 생성되었습니다! 🎉');
    } catch {
      toast.error('AI 회고 생성에 실패했습니다');
    } finally {
      setIsLoadingAI(false);
    }
  };

  // 회고 저장
  const handleSaveRetro = async () => {
    if (!aiRetroContent || isSubmitting || !title.trim()) {
      toast.warning('회고 제목을 입력해주세요');
      return;
    }
    if (!isOnline) {
      toast.warning('네트워크 연결을 확인해주세요');
      return;
    }
    setIsSubmitting(true);
    try {
      await retroService.create({
        retroProjectId,
        title,
        description,
        template: selectedTemplate,
        content: aiRetroContent,
      });
      toast.success('회고가 저장되었습니다! 🎉');
      navigate(`/retro-projects/${projectId}/retros`);
    } catch {
      toast.error('회고 저장에 실패했습니다');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (title.trim() || description.trim() || selectedDevlogIds.length > 0) {
      setConfirmModal({
        isOpen: true,
        title: '작성 취소',
        message: '작성 중인 내용이 있습니다. 정말 나가시겠습니까?',
        onConfirm: () => {
          setConfirmModal((prev) => ({ ...prev, isOpen: false }));
          navigate(-1);
        },
      });
    } else {
      navigate(-1);
    }
  };

  const handleContentChange = (field: string, value: string) => {
    setAiRetroContent((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  return (
    <>
      {isLoadingAI && <LoadingScreen type='retro-summary' />}
      <NetworkStatus />
      <ConfirmModal
        {...confirmModal}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        confirmText='나가기'
        cancelText='계속 작성'
        confirmColor='primary'
      />
      <SEO
        title='개인 회고 작성 | Loggle'
        description='개인 회고를 작성하세요.'
      />

      <div className='w-full h-screen flex flex-row bg-base-muted-30'>
        {/* 데스크톱 Sidebar */}
        <div className='hidden lg:block w-[14.875rem] shrink-0 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto'>
          <Sidebar />
        </div>
        {/* 모바일 Sidebar */}
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        {/* 메인 컨텐츠 영역 */}
        <div className='flex-1 min-w-0 flex flex-col h-screen overflow-y-auto'>
          {/* 모바일 메뉴 버튼과 헤더 - sticky 영역 */}
          <div className='sticky top-0 z-10 bg-base-muted-30 px-4 lg:px-8 pt-6'>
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
                  <button onClick={handleCancel} className='p-2 rounded-lg'>
                    <IoArrowBack className='w-5 h-5 text-base-muted' />
                  </button>
                  <div>
                    <h1 className='text-2xl font-bold'>개인 회고 작성하기</h1>
                    <p className='text-base-muted mt-1'>
                      나만의 성장 포인트를 찾아보세요.
                    </p>
                  </div>
                </div>
                <div className='flex items-center gap-3'>
                  {step === 'setup' && (
                    <Button
                      size='md'
                      color='primary'
                      onClick={generateDraft}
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
                      disabled={!title.trim() || isSubmitting}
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
          </div>

          {/* 스크롤 가능한 콘텐츠 영역 */}
          <div className='flex-1 overflow-y-auto px-4 lg:px-8 pb-6'>
            <RetroProgress currentStep={step} />
            <div className='bg-base-white rounded-xl p-6 shadow-sm'>
              {step === 'setup' && (
                <div className='space-y-6'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                    <Input
                      id='retro-title'
                      name='retroTitle'
                      label='회고 제목'
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder='회고 제목을 입력하세요'
                    />
                  </div>
                  <div>
                    <label className='block text-base font-medium mb-2'>
                      회고 설명
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder='이번 회고의 목적을 입력하세요'
                      className='w-full h-24 p-4 border border-base-muted rounded-lg resize-none'
                    />
                  </div>
                  <div>
                    <label className='block text-base font-medium mb-4'>
                      회고 템플릿 선택
                    </label>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                      {templates.map((template) => (
                        <div
                          key={template.value}
                          className={`p-4 border-2 rounded-lg cursor-pointer ${selectedTemplate === template.value ? 'border-primary bg-primary-bg' : 'border-base-muted hover:border-primary-light'}`}
                          onClick={() => setSelectedTemplate(template.value)}
                        >
                          <h3 className='font-medium'>{template.label}</h3>
                          <p className='text-sm text-base-muted mt-1'>
                            {template.description}
                          </p>
                        </div>
                      ))}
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
                  {/* 제목과 설명 수정 */}
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                    <Input
                      id='retro-title-edit'
                      name='retroTitleEdit'
                      label='회고 제목'
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder='회고 제목을 입력하세요'
                    />
                  </div>
                  <div>
                    <label className='block text-base font-medium mb-2'>
                      회고 설명
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder='이번 회고의 목적을 입력하세요'
                      className='w-full h-24 p-4 border border-base-muted rounded-lg resize-none'
                    />
                  </div>

                  {/* AI 생성된 회고 내용 */}
                  <div>
                    <h3 className='text-lg font-semibold mb-4'>
                      AI 생성된 회고 내용
                    </h3>
                    <RetroContentEditor
                      template={selectedTemplate}
                      content={aiRetroContent}
                      onContentChange={handleContentChange}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 개발일지 선택 모달 */}
      <DevlogSelectModal
        isOpen={isDevlogModalOpen}
        onClose={() => setIsDevlogModalOpen(false)}
        isTeamMode={false}
        devlogs={devlogs}
        selectedDevlogIds={selectedDevlogIds}
        setSelectedDevlogIds={setSelectedDevlogIds}
        onConfirm={() => {}}
      />
    </>
  );
};

export default PersonalCreateRetro;
