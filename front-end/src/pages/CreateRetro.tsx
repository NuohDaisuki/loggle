import { useState, useEffect } from 'react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import {
  IoArrowBack,
  IoClose,
  IoCheckbox,
  IoSquareOutline,
} from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';
import ConfirmModal from '@/components/organisms/ConfirmModal';
import { retroService, getErrorMessage } from '@/services/retroService';
import type {
  RetroTemplate,
  Devlog,
  AIRetroContent,
  RetroTemplateOption,
  ToastState,
  ConfirmModalState,
} from '@/types/retro';
import { FocusTrap } from '@/components/atoms/FocusTrap';

// 토스트 컴포넌트
interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  const colors = {
    success: 'bg-green-50 border-green-200 text-green-700',
    error: 'bg-red-50 border-red-200 text-red-700',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    info: 'bg-blue-50 border-blue-200 text-blue-700',
  };

  const icons = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️',
  };

  useEffect(() => {
    const timer = setTimeout(() => onClose(), 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed top-4 right-4 ${colors[type]} border px-4 py-3 rounded-lg shadow-lg z-50 max-w-sm`}
    >
      <div className='flex items-center'>
        <span className='mr-3'>{icons[type]}</span>
        <div className='flex-1'>
          <p className='text-sm'>{message}</p>
        </div>
        <button onClick={onClose} className='ml-4 hover:opacity-70'>
          <IoClose className='w-4 h-4' />
        </button>
      </div>
    </div>
  );
};

// 네트워크 상태 컴포넌트
const NetworkStatus: React.FC = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className='fixed top-16 right-4 bg-red-100 border border-red-300 text-red-700 px-4 py-2 rounded-lg shadow-lg z-50'>
      <div className='flex items-center'>
        <span className='mr-2'>📶</span>
        <span className='text-sm'>네트워크 연결이 끊어졌습니다</span>
      </div>
    </div>
  );
};

// 개발일지 선택 모달
interface DevlogSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedIds: number[]) => void;
  devlogs: Devlog[]; // 타입 수정
}

const DevlogSelectModal: React.FC<DevlogSelectModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  devlogs,
}) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const containerRef = FocusTrap(isOpen);

  useEffect(() => {
    const handleModalClose = () => {
      handleClose();
    };

    const container = containerRef.current;
    if (container && isOpen) {
      container.addEventListener('modal-close', handleModalClose);
      return () => {
        container.removeEventListener('modal-close', handleModalClose);
      };
    }
  }, [isOpen]);

  const toggleSelection = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((selectedId) => selectedId !== id)
        : [...prev, id]
    );
  };

  const handleConfirm = () => {
    onConfirm(selectedIds);
    setSelectedIds([]);
    onClose();
  };

  const handleClose = () => {
    setSelectedIds([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className='fixed bg-gray-300/50 inset-0 flex items-center justify-center z-50 p-4'
      onClick={handleClose}
    >
      <div
        ref={containerRef} // 포커스 트랩 ref 적용
        className='bg-white rounded-xl max-w-2xl w-full max-h-[80vh] overflow-hidden'
        role='dialog' // 접근성 개선
        aria-modal='true'
        aria-labelledby='modal-title'
        onClick={(e) => e.stopPropagation()}
      >
        <div className='p-6 border-b'>
          <div className='flex items-center justify-between'>
            <h2 className='text-xl font-bold text-base-foreground'>
              개발일지 선택
            </h2>
            <button
              onClick={handleClose}
              className='p-2 hover:bg-base-muted-30 rounded-lg'
            >
              <IoClose className='w-5 h-5' />
            </button>
          </div>
          <p className='text-base-muted mt-2'>
            회고에 포함할 개발일지를 선택하세요 (복수 선택 가능)
          </p>
        </div>

        <div className='p-6 overflow-y-auto max-h-96'>
          {devlogs.length === 0 ? (
            <div className='text-center py-8'>
              <div className='text-4xl mb-4'>📝</div>
              <p className='text-base-muted'>선택 가능한 개발일지가 없습니다</p>
            </div>
          ) : (
            <div className='space-y-3'>
              {devlogs.map((devlog) => (
                <div
                  key={devlog.id}
                  className='border border-base-muted rounded-lg p-4 hover:bg-base-muted-30 cursor-pointer transition-colors'
                  onClick={() => toggleSelection(devlog.id)}
                >
                  <div className='flex items-start gap-3'>
                    <div className='mt-1'>
                      {selectedIds.includes(devlog.id) ? (
                        <IoCheckbox className='w-5 h-5 text-primary' />
                      ) : (
                        <IoSquareOutline className='w-5 h-5 text-base-muted' />
                      )}
                    </div>
                    <div className='flex-1'>
                      <h3 className='font-medium text-base-foreground mb-2'>
                        {devlog.title}
                      </h3>
                      {devlog.tags.length > 0 && (
                        <div className='flex flex-wrap gap-2'>
                          {devlog.tags.map((tag, index) => (
                            <span
                              key={index}
                              className='px-2 py-1 bg-primary-bg text-primary text-xs rounded-full'
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className='p-6 border-t flex justify-end gap-3'>
          <Button color='muted' onClick={handleClose}>
            취소
          </Button>
          <Button
            color='primary'
            onClick={handleConfirm}
            disabled={selectedIds.length === 0}
          >
            선택 완료 ({selectedIds.length}개)
          </Button>
        </div>
      </div>
    </div>
  );
};

const CreateRetro = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 기본 정보
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTemplate, setSelectedTemplate] =
    useState<RetroTemplate>('KPT'); // 타입 수정
  const [selectedDevlogIds, setSelectedDevlogIds] = useState<number[]>([]);
  const [retroProjectId] = useState(1); // 실제로는 프로젝트 선택 로직 필요
  const [retroFolderId, setRetroFolderId] = useState<number | null>(null);

  // AI 생성된 회고 내용
  const [aiRetroContent, setAiRetroContent] = useState<AIRetroContent | null>(
    null
  ); // 타입 수정

  // 상태 관리
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [isDevlogModalOpen, setIsDevlogModalOpen] = useState(false);
  const [devlogs, setDevlogs] = useState<Devlog[]>([]); // 타입 수정
  const [step, setStep] = useState<'setup' | 'generated' | 'editing'>('setup');

  // 에러 및 토스트
  const [toast, setToast] = useState<ToastState | null>(null); // 타입 수정

  // 확인 모달
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState>({
    // 타입 수정
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // 템플릿 옵션
  const templates: RetroTemplateOption[] = [
    {
      value: 'KPT' as const,
      label: 'KPT',
      description: 'Keep, Problem, Try 형식으로 회고',
    },
    {
      value: 'TIL' as const,
      label: 'TIL',
      description: 'Today I Learned 형식으로 회고',
    },
    {
      value: 'CSS' as const,
      label: 'CSS',
      description: 'Continue, Stop, Start 형식으로 회고',
    },
    {
      value: 'NONE' as const,
      label: '자유형',
      description: '자유로운 형식으로 회고',
    },
  ];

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
      if (title.trim() || description.trim() || selectedDevlogIds.length > 0) {
        e.preventDefault();
        e.returnValue = '작성 중인 내용이 있습니다. 정말 나가시겠습니까?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [title, description, selectedDevlogIds]);

  // 개발일지 목록 불러오기 (모달 열 때)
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
    setConfirmModal({
      isOpen: true,
      title,
      message,
      onConfirm,
    });
  };

  // 개발일지 목록 불러오기 - retroService 사용
  const fetchDevlogs = async () => {
    try {
      const devlogList = await retroService.fetchDevlogs(retroProjectId);
      setDevlogs(devlogList);
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      showToast('error', errorMessage);
    }
  };

  // AI 회고 초안 생성 - retroService 사용
  const generateAIRetro = async () => {
    if (!isOnline || selectedDevlogIds.length === 0) {
      showToast('warning', '개발일지를 선택해주세요');
      return;
    }

    setIsLoadingAI(true);
    try {
      const aiRetro = await retroService.generateAIRetro({
        template: selectedTemplate,
        devlogIds: selectedDevlogIds,
      });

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

  // 회고 저장 - retroService 사용
  const handleSaveRetro = async () => {
    if (!title.trim() || !aiRetroContent || isSubmitting) return;

    if (!isOnline) {
      showToast('warning', '네트워크 연결을 확인해주세요');
      return;
    }

    setIsSubmitting(true);
    try {
      await retroService.saveRetro({
        retroProjectId,
        retroFolderId,
        title,
        description,
        template: selectedTemplate,
        aiRetro: aiRetroContent,
      });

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
    if (title.trim() || description.trim() || selectedDevlogIds.length > 0) {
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

  // AI 회고 내용 수정
  const handleContentChange = (field: string, value: string) => {
    setAiRetroContent((prev: AIRetroContent | null) => ({
      ...prev,
      [field]: value,
    }));
  };

  const renderAIContent = () => {
    if (!aiRetroContent) return null;

    switch (selectedTemplate) {
      case 'KPT':
        return (
          <div className='space-y-6'>
            <div>
              <label className='block text-base font-medium text-base-foreground mb-3'>
                Keep (계속할 것)
              </label>
              <textarea
                value={aiRetroContent.keep || ''}
                onChange={(e) => handleContentChange('keep', e.target.value)}
                className='w-full h-24 p-4 border border-base-muted rounded-lg resize-none outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary'
                placeholder='잘했던 점, 계속 유지할 부분을 입력하세요...'
              />
            </div>
            <div>
              <label className='block text-base font-medium text-base-foreground mb-3'>
                Problem (문제점)
              </label>
              <textarea
                value={aiRetroContent.problem || ''}
                onChange={(e) => handleContentChange('problem', e.target.value)}
                className='w-full h-24 p-4 border border-base-muted rounded-lg resize-none outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary'
                placeholder='개선이 필요한 문제점을 입력하세요...'
              />
            </div>
            <div>
              <label className='block text-base font-medium text-base-foreground mb-3'>
                Try (시도할 것)
              </label>
              <textarea
                value={aiRetroContent.try || ''}
                onChange={(e) => handleContentChange('try', e.target.value)}
                className='w-full h-24 p-4 border border-base-muted rounded-lg resize-none outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary'
                placeholder='앞으로 시도해볼 점을 입력하세요...'
              />
            </div>
          </div>
        );
      default:
        // TIL, CSS, NONE의 경우 Q&A 형식
        const questions = ['Q1', 'Q2', 'Q3'];
        const answers = ['A1', 'A2', 'A3'];

        return (
          <div className='space-y-6'>
            {questions.map((qKey, index) => (
              <div key={index}>
                <div className='mb-3'>
                  <label className='block text-base font-medium text-base-foreground mb-2'>
                    질문 {index + 1}
                  </label>
                  <input
                    type='text'
                    value={aiRetroContent[qKey as keyof AIRetroContent] || ''}
                    onChange={(e) => handleContentChange(qKey, e.target.value)}
                    className='w-full p-3 border border-base-muted rounded-lg outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary'
                    placeholder={`질문 ${index + 1}을 입력하세요...`}
                  />
                </div>
                <div>
                  <label className='block text-base font-medium text-base-foreground mb-2'>
                    답변 {index + 1}
                  </label>
                  <textarea
                    value={
                      aiRetroContent[answers[index] as keyof AIRetroContent] ||
                      ''
                    }
                    onChange={(e) =>
                      handleContentChange(answers[index], e.target.value)
                    }
                    className='w-full h-24 p-4 border border-base-muted rounded-lg resize-none outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary'
                    placeholder={`질문 ${index + 1}에 대한 답변을 입력하세요...`}
                  />
                </div>
              </div>
            ))}
          </div>
        );
    }
  };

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

      <SEO title='회고 작성 | Loggle' description='새로운 회고를 작성하세요.' />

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
                    회고 작성하기
                  </h1>
                  <p className='text-base-muted mt-1'>
                    프로젝트 경험을 돌아보고 성장 포인트를 찾아보세요.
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

          {/* 진행 단계 표시 */}
          <div className='bg-base-white rounded-xl p-6 mb-6 shadow-sm'>
            <div className='flex items-center space-x-4'>
              <div
                className={`flex items-center ${step === 'setup' ? 'text-primary' : 'text-base-muted'}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step === 'setup'
                      ? 'bg-primary text-white'
                      : 'bg-base-muted-30'
                  }`}
                >
                  1
                </div>
                <span className='ml-2 font-medium'>회고 작성</span>
              </div>
              <div className='flex-1 h-0.5 bg-base-muted-30'></div>
              <div
                className={`flex items-center ${step === 'generated' ? 'text-primary' : 'text-base-muted'}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step === 'generated'
                      ? 'bg-primary text-white'
                      : 'bg-base-muted-30'
                  }`}
                >
                  2
                </div>
                <span className='ml-2 font-medium'>AI 생성 & 저장</span>
              </div>
            </div>
          </div>

          {/* 메인 폼 */}
          <div className='bg-base-white rounded-xl p-6 shadow-sm'>
            {step === 'setup' && (
              <div className='space-y-6'>
                {/* 기본 정보 */}
                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                  <Input
                    label='회고 제목'
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder='회고 제목을 입력하세요'
                    id={''}
                    name={''}
                  />

                  <div>
                    <label className='block text-base font-medium text-base-foreground mb-2'>
                      폴더 ID (선택사항)
                    </label>
                    <input
                      type='number'
                      value={retroFolderId || ''}
                      onChange={(e) =>
                        setRetroFolderId(
                          e.target.value ? parseInt(e.target.value) : null
                        )
                      }
                      placeholder='주차별 폴더 ID (선택사항)'
                      className='w-full p-3 border border-base-muted rounded-lg outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary'
                    />
                  </div>
                </div>

                {/* 설명 */}
                <div>
                  <label className='block text-base font-medium text-base-foreground mb-2'>
                    회고 설명
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder='이번 회고의 목적이나 배경을 간단히 설명해주세요'
                    className='w-full h-24 p-4 border border-base-muted rounded-lg resize-none outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary'
                  />
                </div>

                {/* 템플릿 선택 */}
                <div>
                  <label className='block text-base font-medium text-base-foreground mb-4'>
                    회고 템플릿 선택
                  </label>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    {templates.map((template) => (
                      <div
                        key={template.value}
                        className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                          selectedTemplate === template.value
                            ? 'border-primary bg-primary-bg'
                            : 'border-base-muted hover:border-primary-light'
                        }`}
                        onClick={() => setSelectedTemplate(template.value)}
                      >
                        <div className='flex items-start'>
                          <div
                            className={`w-5 h-5 rounded-full border-2 mt-1 mr-3 ${
                              selectedTemplate === template.value
                                ? 'border-primary bg-primary'
                                : 'border-base-muted'
                            }`}
                          >
                            {selectedTemplate === template.value && (
                              <div className='w-full h-full rounded-full bg-white scale-[0.4]'></div>
                            )}
                          </div>
                          <div>
                            <h3 className='font-medium text-base-foreground'>
                              {template.label}
                            </h3>
                            <p className='text-sm text-base-muted mt-1'>
                              {template.description}
                            </p>
                          </div>
                        </div>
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
                {/* 회고 내용 편집 */}
                <div>
                  <h2 className='text-lg font-semibold text-base-foreground mb-4'>
                    AI가 생성한 회고 내용을 확인하고 수정하세요
                  </h2>
                  {renderAIContent()}
                </div>

                {/* 최종 확인을 위한 제목/설명 표시 */}
                <div className='bg-base-muted-30 p-4 rounded-lg'>
                  <h3 className='font-medium text-base-foreground mb-2'>
                    회고 요약
                  </h3>
                  <div className='space-y-2 text-sm'>
                    <p>
                      <span className='font-medium'>제목:</span> {title}
                    </p>
                    <p>
                      <span className='font-medium'>설명:</span>{' '}
                      {description || '없음'}
                    </p>
                    <p>
                      <span className='font-medium'>템플릿:</span>{' '}
                      {
                        templates.find((t) => t.value === selectedTemplate)
                          ?.label
                      }
                    </p>
                    <p>
                      <span className='font-medium'>선택된 개발일지:</span>{' '}
                      {selectedDevlogIds.length}개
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

export default CreateRetro;
