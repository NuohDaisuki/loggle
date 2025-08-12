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
import { retroService, getErrorMessage } from '@/services/retroService';

// 공통 컴포넌트 import
import { Toast } from '@/components/retro/common/Toast';
import { NetworkStatus } from '@/components/retro/common/NetworkStatus';
import { RetroProgress } from '@/components/retro/common/RetroProgress';
import { DevlogSelectModal } from '@/components/retro/common/DevlogSelectModal';
import { RetroContentEditor } from '@/components/retro/common/RetroContentEditor';

import type {
  RetroTemplate,
  Devlog,
  ToastState,
  ConfirmModalState,
} from '@/types/retro';

// 타입 정의
interface KPTContent {
  keep: string;
  problem: string;
  try: string;
}

interface TILContent {
  today: string;
  insight: string;
  learned: string;
}

interface CSSContent {
  continue: string;
  stop: string;
  start: string;
}

interface NONETextContent {
  text: string;
}

interface NONEQAContent {
  Q1: string;
  A1: string;
  Q2: string;
  A2: string;
  Q3: string;
  A3: string;
}

type AIRetroContent =
  | KPTContent
  | TILContent
  | CSSContent
  | NONETextContent
  | NONEQAContent;

const TeamCreateRetro: React.FC = () => {
  const navigate = useNavigate();
  const { projectId, folderId } = useParams<{
    projectId: string;
    folderId: string;
  }>();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 기본 정보
  const [selectedDevlogIds, setSelectedDevlogIds] = useState<number[]>([]);
  const [folderTemplate, setFolderTemplate] = useState<RetroTemplate>('KPT');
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
  const [step, setStep] = useState<'setup' | 'generated' | 'editing'>('setup');

  // 에러 및 토스트
  const [toast, setToast] = useState<ToastState | null>(null);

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

  // 폴더 템플릿 조회
  useEffect(() => {
    fetchFolderTemplate();
  }, [retroProjectId, retroFolderId]);

  // 개발일지 목록 불러오기
  useEffect(() => {
    if (isDevlogModalOpen) {
      fetchDevlogs();
    }
  }, [isDevlogModalOpen]);

  const showToast = (
    type: 'success' | 'error' | 'warning' | 'info',
    message: string
  ) => {
    setToast({ type, message });
  };

  const showConfirmModal = (
    title: string,
    message: string,
    onConfirm: () => void
  ) => {
    setConfirmModal({ isOpen: true, title, message, onConfirm });
  };

  // 폴더 템플릿 조회
  const fetchFolderTemplate = async () => {
    setIsLoadingTemplate(true);
    try {
      const response = await retroService.getFolderTemplate(
        retroProjectId,
        retroFolderId
      );
      setFolderTemplate(response.data.template);
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      showToast('error', errorMessage);
      // 기본값으로 폴백
      setFolderTemplate('KPT');
    } finally {
      setIsLoadingTemplate(false);
    }
  };

  // 개발일지 목록 불러오기
  const fetchDevlogs = async () => {
    try {
      const devlogList = await retroService.fetchDevlogs(retroProjectId);
      setDevlogs(devlogList);
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      showToast('error', errorMessage);
    }
  };

  // AI 회고 초안 생성 (팀 프로젝트용)
  const generateAIRetro = async () => {
    if (!isOnline || selectedDevlogIds.length === 0) {
      showToast('warning', '개발일지를 선택해주세요');
      return;
    }

    setIsLoadingAI(true);
    try {
      const request = {
        retroProjectId,
        retroFolderId,
        devlogIds: selectedDevlogIds,
      };

      const aiRetro = await retroService.generateAIRetro(request);
      setAiRetroContent(aiRetro);
      setStep('generated');
      showToast('success', 'AI 회고 초안이 생성되었습니다! 🎉');
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      showToast('error', errorMessage);
    } finally {
      setIsLoadingAI(false);
    }
  };

  // 팀 회고 저장
  const handleSaveRetro = async () => {
    if (!aiRetroContent || isSubmitting) return;

    if (!isOnline) {
      showToast('warning', '네트워크 연결을 확인해주세요');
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
      showToast('success', '회고가 저장되었습니다! 🎉');
      navigate('/retro');
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      showToast('error', errorMessage);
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
          showToast('info', '회고 작성이 취소되었습니다');
          navigate('/retro');
        }
      );
    } else {
      navigate('/retro');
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
      KPT: 'KPT (Keep, Problem, Try)',
      TIL: 'TIL (Today I Learned)',
      CSS: 'CSS (Continue, Stop, Start)',
      NONE: '자유형',
    };
    return templates[template] || template;
  };

  if (isLoadingTemplate) {
    return <LoadingScreen type='initial' />;
  }

  return (
    <>
      {isLoadingAI && <LoadingScreen type='initial' />}

      <NetworkStatus />

      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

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

      <DevlogSelectModal
        isOpen={isDevlogModalOpen}
        onClose={() => setIsDevlogModalOpen(false)}
        onConfirm={(ids) => setSelectedDevlogIds(ids)}
        devlogs={devlogs}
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
                </div>

                {/* 폴더 정보 */}
                <div>
                  <label className='block text-base font-medium text-base-foreground mb-2'>
                    폴더 정보
                  </label>
                  <div className='p-4 border border-base-muted rounded-lg bg-base-muted-30'>
                    <p className='text-sm text-base-muted'>
                      프로젝트 ID: {retroProjectId} | 폴더 ID: {retroFolderId}
                    </p>
                    <p className='text-sm text-base-muted mt-1'>
                      회고 제목은 "{'{'}닉네임{'}'}의 회고" 형태로 자동
                      생성됩니다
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
                      <span className='font-medium'>프로젝트 타입:</span> 팀
                      프로젝트
                    </p>
                    <p>
                      <span className='font-medium'>폴더 ID:</span>{' '}
                      {retroFolderId}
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
    </>
  );
};

export default TeamCreateRetro;
