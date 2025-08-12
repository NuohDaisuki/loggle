import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoArrowBack, IoClose } from 'react-icons/io5';
import ConfirmModal from '@/components/organisms/ConfirmModal';

// ✨ 토스트 컴포넌트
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

// 타입 정의
// interface RetroFolderRequest {
//   retro_project_id: number;
//   title: string;
//   description: string;
//   template: string;
// }

// interface ApiResponse {
//   message: string;
//   data: null;
// }

type TemplateType = 'kpt' | 'til' | 'css' | 'free';

interface TemplateOption {
  id: TemplateType;
  name: string;
  description: string;
  details: string[];
}

const RetroTeamFolderCreate: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 상태 관리
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType>('kpt');
  const isLoading = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // 새로운 상태들
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // 에러 처리 상태
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
  } | null>(null);

  // 확인 모달 상태
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // 상수 정의
  const MAX_TITLE_LENGTH = 100;
  const MAX_DESCRIPTION_LENGTH = 500;

  // 템플릿 옵션
  const templateOptions: TemplateOption[] = [
    {
      id: 'kpt',
      name: 'KPT 회고',
      description: 'Keep, Problem, Try 형식으로 회고',
      details: [
        'Keep : 좋았던 것, 유지할 것',
        'Problem : 개선이 필요한 것',
        'Try : 다음에 시도해볼 것',
      ],
    },
    {
      id: 'til',
      name: 'TIL 회고',
      description: 'Today I Learned 형식으로 회고',
      details: [
        '오늘배운 : 오늘 무엇을 배웠는지',
        '궁금한 점 : 나는 무엇이 궁금한지',
        '느낀점 : 무엇을 느꼈는지',
      ],
    },
    {
      id: 'css',
      name: 'CSS 회고',
      description: 'Continue, Stop, Start 형식으로 회고',
      details: [
        'Continue : 계속하고자 하는 것',
        'Stop : 그만 두고자 하는 것',
        'Start : 새롭게 시작하고자 하는 것',
      ],
    },
    {
      id: 'free',
      name: '자유 형식 회고',
      description: '자유로운 형식으로 작성하는 회고',
      details: ['자유로운 형식으로 팀 회고를 진행합니다'],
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
      if (title.trim() || description.trim()) {
        e.preventDefault();
        e.returnValue = '작성 중인 내용이 있습니다. 정말 나가시겠습니까?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [title, description]);

  // 키보드 단축키 지원
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'Enter':
            e.preventDefault();
            if (!isSubmitting && title.trim()) {
              handleSubmit();
            }
            break;
          case 'Escape':
            e.preventDefault();
            handleCancel();
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [title, description, isSubmitting]);

  // 토스트 표시 함수
  const showToast = (
    type: 'success' | 'error' | 'warning' | 'info',
    message: string
  ) => {
    setToast({ type, message });
  };

  // 확인 모달 표시 함수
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

  // 에러 처리 함수
  const handleApiError = (error: any) => {
    if (error.message?.includes('HTTP Error:')) {
      const status = parseInt(error.message.split(':')[1]?.trim());

      switch (status) {
        case 400:
          showToast('error', '입력 정보를 확인해주세요');
          break;
        case 401:
          showToast('error', '로그인이 필요합니다');
          break;
        case 403:
          showToast('error', '관리자 권한이 필요합니다');
          break;
        case 404:
          showToast('error', '프로젝트를 찾을 수 없습니다');
          break;
        case 429:
          showToast(
            'warning',
            '요청이 너무 많습니다. 잠시 후 다시 시도해주세요'
          );
          break;
        case 500:
          showToast(
            'error',
            '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요'
          );
          break;
        default:
          showToast('error', '오류가 발생했습니다. 다시 시도해주세요');
      }
    } else {
      showToast('error', '네트워크 연결을 확인해주세요');
    }
  };

  // API 호출 함수
  // const createRetroFolder = async (
  //   data: RetroFolderRequest
  // ): Promise<ApiResponse> => {
  //   const response = await fetch('/api/v1/retro-folders', {
  //     method: 'POST',
  //     headers: {
  //       'Content-Type': 'application/json',
  //     },
  //     body: JSON.stringify(data),
  //   });

  //   if (!response.ok) {
  //     throw new Error(`HTTP Error: ${response.status}`);
  //   }

  //   return response.json();
  // };

  // 폼 제출 핸들러
  const handleSubmit = async () => {
    if (!title.trim()) {
      showToast('warning', '회고 폴더 제목을 입력해주세요');
      return;
    }

    if (!projectId) {
      showToast('error', '프로젝트 ID가 없습니다');
      return;
    }

    if (!isOnline) {
      showToast('warning', '네트워크 연결을 확인해주세요');
      return;
    }

    setIsSubmitting(true);

    try {
      // const requestData: RetroFolderRequest = {
      //   retro_project_id: parseInt(projectId),
      //   title: title.trim(),
      //   description: description.trim(),
      //   template: selectedTemplate,
      // };

      //const result = await createRetroFolder(requestData);

      showToast('success', '회고 폴더가 성공적으로 생성되었습니다! 🎉');

      // 잠시 후 페이지 이동 (성공 메시지를 보여주기 위해)
      setTimeout(() => {
        navigate(`/projects/${projectId}/retro-folders`);
      }, 1500);
    } catch (error) {
      console.error('Error creating retro folder:', error);
      handleApiError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 취소 처리 함수
  const handleCancel = () => {
    if (title.trim() || description.trim()) {
      showConfirmModal(
        '작성 취소',
        '작성 중인 내용이 있습니다. 정말 나가시겠습니까?',
        () => {
          setConfirmModal((prev) => ({ ...prev, isOpen: false }));
          showToast('info', '회고 폴더 생성이 취소되었습니다');
          navigate(`/projects/${projectId}/retro-folders`);
        }
      );
    } else {
      navigate(`/projects/${projectId}/retro-folders`);
    }
  };

  return (
    <>
      {isLoading && <LoadingScreen type='initial' />}

      <NetworkStatus />

      {/* 토스트 알림 */}
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* 확인 모달 */}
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

      <SEO
        title='팀 회고 폴더 생성 | Loggle'
        description='팀 회고 폴더를 생성하세요.'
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
                  onClick={handleCancel}
                  className='p-2 hover:bg-transparent rounded-lg transition-colors'
                >
                  <IoArrowBack className='w-5 h-5 text-base-muted' />
                </button>
                <div>
                  <h1 className='text-2xl font-bold text-base-foreground'>
                    팀 회고 폴더 생성하기
                  </h1>
                  <p className='text-base-muted mt-1'>
                    팀원들과 함께 성장할 수 있는 회고 공간을 만들어보세요.
                  </p>
                </div>
              </div>

              <div className='flex items-center gap-3'>
                <Button size='md' color='muted' onClick={handleCancel}>
                  취소
                </Button>

                <Button
                  size='md'
                  color='primary'
                  onClick={handleSubmit}
                  disabled={!title.trim() || isSubmitting}
                >
                  {isSubmitting ? '생성 중...' : '폴더 생성'}
                </Button>
              </div>
            </div>
          </div>

          {/* 메인 폼 */}
          <div className='bg-base-white rounded-xl p-6 shadow-sm'>
            <div className='space-y-6'>
              {/* 제목 입력 */}
              <Input
                id='retro-folder-title'
                name='title'
                label='회고 폴더 제목'
                value={title}
                onChange={(e) => {
                  const newTitle = e.target.value;
                  if (newTitle.length <= MAX_TITLE_LENGTH) {
                    setTitle(newTitle);
                  } else {
                    showToast(
                      'warning',
                      `제목은 ${MAX_TITLE_LENGTH}자 이내로 입력해주세요`
                    );
                  }
                }}
                placeholder='회고 폴더의 제목을 입력해주세요. ex) 6주차 회고'
                className='text-lg'
              />
              <div className='text-right text-base text-base-muted'>
                {title.length}/{MAX_TITLE_LENGTH}
              </div>

              {/* 설명 입력 */}
              <div>
                <label
                  htmlFor='description'
                  className='block text-base font-medium text-base-foreground mb-2'
                >
                  회고 폴더 설명 (선택사항)
                </label>
                <textarea
                  id='description'
                  value={description}
                  onChange={(e) => {
                    const newDescription = e.target.value;
                    if (newDescription.length <= MAX_DESCRIPTION_LENGTH) {
                      setDescription(newDescription);
                    } else {
                      showToast(
                        'warning',
                        `설명은 ${MAX_DESCRIPTION_LENGTH}자 이내로 입력해주세요`
                      );
                    }
                  }}
                  placeholder='이번 회고 폴더의 목적이나 배경을 간단히 설명해주세요'
                  className='w-full h-24 p-4 border border-base-muted rounded-lg resize-none outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary'
                  rows={3}
                />
                <div className='text-right text-xs text-base-muted mt-1'>
                  {description.length}/{MAX_DESCRIPTION_LENGTH}
                </div>
              </div>

              {/* 템플릿 선택 */}
              <div>
                <label className='block text-base font-medium text-base-foreground mb-4'>
                  기본 회고 템플릿 선택
                </label>
                <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
                  {templateOptions.map((template) => (
                    <div
                      key={template.id}
                      className={`
                        border-2 rounded-lg p-4 cursor-pointer transition-all duration-200
                        ${
                          selectedTemplate === template.id
                            ? 'border-yellow-400 bg-yellow-50 shadow-sm'
                            : 'border-base-muted hover:border-primary-light hover:shadow-sm'
                        }
                      `}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      <div className='flex items-start'>
                        <div
                          className={`w-5 h-5 rounded-full border-2 mt-1 mr-3 ${
                            selectedTemplate === template.id
                              ? 'border-yellow-400 bg-yellow-400'
                              : 'border-base-muted'
                          }`}
                        >
                          {selectedTemplate === template.id && (
                            <div className='w-full h-full rounded-full bg-white scale-[0.4]'></div>
                          )}
                        </div>
                        <div className='flex-1'>
                          <h3 className='text-base font-semibold text-base-foreground mb-1'>
                            {template.name}
                          </h3>
                          <p className='text-sm text-base-muted mb-2'>
                            {template.description}
                          </p>
                          <div className='text-xs text-base-muted'>
                            {template.details.map((detail, index) => (
                              <div key={index} className='mb-1'>
                                • {detail}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 관리자 안내 */}
              <div className='bg-primary-bg p-4 rounded-lg border border-primary-light'>
                <h3 className='font-medium text-primary mb-2'>
                  👑 관리자 권한 안내
                </h3>
                <div className='text-sm text-primary space-y-1'>
                  <p>• 회고 폴더는 관리자만 생성할 수 있습니다</p>
                  <p>
                    • 생성된 폴더에서 팀원들이 개별 회고를 작성할 수 있습니다
                  </p>
                  <p>
                    •{' '}
                    <kbd className='px-1.5 py-0.5 bg-white rounded text-xs'>
                      Ctrl + Enter
                    </kbd>{' '}
                    단축키로 빠른 생성이 가능합니다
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

export default RetroTeamFolderCreate;
