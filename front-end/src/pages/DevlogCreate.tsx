import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { toast } from 'react-toastify';
import { IoMdMenu } from 'react-icons/io';
import { IoArrowBack, IoClose, IoChevronDown } from 'react-icons/io5';
import { useLocation, useNavigate } from 'react-router-dom';
import ConfirmModal from '@/components/organisms/ConfirmModal';
import { projectService } from '@/services/projectService';
import type { ProjectItem } from '@/types/project';
import devlogService from '@/services/devlogService';
import type { AiRequest } from '@/types/ai';
import useDevlogStore from '@/store/useDevlogStore';
import CommitSelectModal from '@/components/organisms/CommitSelectModal';
import useStampStore from '@/store/useStampStore';
import userService from '@/services/userService';

//마크다운 관련 라이브러리
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeHighlight from 'rehype-highlight';

import 'github-markdown-css/github-markdown.css';
import 'highlight.js/styles/github.css'; 

const Q_HEADER = '# ❓ 질문 목록';

const formatQuestion = (n: number, q: string) =>
  `${n}. ${q}\n\n   *답변:* \n\n`;

// 초기 질문 묶음을 문서 끝에 붙임 (헤더 포함)
function appendInitialQuestionsAtEnd(doc: string, qs: string[]) {
  if (!qs.length) return doc;
  const base = doc.trimEnd();
  const header = base.length ? `\n\n${Q_HEADER}\n\n` : `${Q_HEADER}\n\n`;
  const body = qs.map((q, i) => formatQuestion(i + 1, q)).join('');
  return base + header + body;
}

// 추가 질문 한 개를 문서 끝에 붙임
function appendOneQuestionAtEnd(doc: string, q: string, nextNumber?: number) {
  const base = doc.trimEnd();
  if (base.includes(Q_HEADER)) {
    // 헤더가 이미 있으면 번호만 이어붙임
    const n = typeof nextNumber === 'number' ? nextNumber : 1;
    return base + `\n` + formatQuestion(n, q);
  }
  // 헤더가 없으면 헤더부터 새로 생성
  return base + `\n\n${Q_HEADER}\n\n` + formatQuestion(1, q);
}


// (로컬 커스텀 토스트 제거, react-toastify 사용)

//네트워크 상태 컴포넌트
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

const DevlogCreate = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 프로젝트 관련 상태 추가
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(
    null
  );
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);

  // AI로 받은 데이터 상태
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [questions, setQuestions] = useState<string[]>([]);
  const [isLoadingAI, setIsLoadingAI] = useState(false);

  // 로딩 타입 상태 추가
  const [loadingType, setLoadingType] = useState<'initial' | 'additional'>(
    'initial'
  );
  const [isAIContentGenerated, setIsAIContentGenerated] = useState(false);
  const [activePane, setActivePane] = useState<'editor' | 'preview'>('editor');

  //새로운 상태들
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Tab 키 처리 함수
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = e.target as HTMLTextAreaElement;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;

      if (e.shiftKey) {
        // Shift+Tab: 들여쓰기 제거
        const beforeCursor = content.substring(0, start);
        const afterCursor = content.substring(end);
        const lines = beforeCursor.split('\n');
        const currentLine = lines[lines.length - 1];
        
        if (currentLine.startsWith('  ')) {
          // 2칸 스페이스 제거
          lines[lines.length - 1] = currentLine.substring(2);
          const newContent = lines.join('\n') + afterCursor;
          setContent(newContent);
          
          // 커서 위치 조정
          setTimeout(() => {
            textarea.selectionStart = textarea.selectionEnd = start - 2;
          }, 0);
        }
      } else {
        // Tab: 들여쓰기 추가 (2칸 스페이스)
        const newContent = content.substring(0, start) + '  ' + content.substring(end);
        setContent(newContent);
        
        // 커서 위치 조정
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 2;
        }, 0);
      }
    }
  };

  // 커밋 선택 모달 상태 및 저장소 연동
  const [isCommitModalOpen, setIsCommitModalOpen] = useState(false);
  const [isLoadingCommitList, setIsLoadingCommitList] = useState(false);
  const {
    commitList,
    setCommitList,
    selectedCommitHashes,
    setSelectedCommitHashes,
    setDevlogs,
  } = useDevlogStore();
  const { stamps, setStamps } = useStampStore();
  const clearCommitSelection = () => {
    setCommitList([]);
    setSelectedCommitHashes([]);
  };

  // 에러 처리 상태
  // 로컬 토스트 상태 제거 (react-toastify 사용)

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

  // ✅ 프로젝트 잠김 여부
  const state = location.state as { devlogProjectId?: number } | null;
  const preselectId = state?.devlogProjectId;
  const isProjectLocked = !!preselectId; // true면 변경 불가

  // 프로젝트 목록 가져오기
  useEffect(() => {
    setIsLoadingProjects(true);
    projectService.getProjects(
      (data) => {
        setProjects(data);
        if (
          preselectId &&
          data.some((p) => p.devlogProjectId === preselectId)
        ) {
          setSelectedProjectId(preselectId); // 사전 선택
        }
        setIsLoadingProjects(false);
      },
      (error) => {
        console.error('프로젝트 목록 조회 실패:', error);
        toast.error('프로젝트 목록을 불러오는데 실패했습니다');
        setIsLoadingProjects(false);
      }
    );
  }, [preselectId]);

  // 네트워크 상태 감지
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('네트워크가 다시 연결되었습니다');
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.error('네트워크 연결이 끊어졌습니다');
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
      if (title.trim() || content.trim()) {
        e.preventDefault();
        e.returnValue = '작성 중인 내용이 있습니다. 정말 나가시겠습니까?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [title, content]);

  // 브라우저 뒤로가기 시에도 ConfirmModal 노출 (사전 차단 없이 이벤트 시점에만 복귀)
  const popstateHandlerRef = useRef<((e: PopStateEvent) => void) | null>(null);
  useEffect(() => {
    const handlePopState = () => {
      const hasUnsaved = !!(title.trim() || content.trim());
      if (!hasUnsaved) return;
      // 일단 뒤로가기로 이동된 상태를 즉시 복귀
      window.history.go(1);
      // 모달 오픈 후 확인 시 실제로 뒤로가기 수행
      showConfirmModal(
        '작성 취소',
        '작성 중인 내용이 있습니다. 정말 나가시겠습니까?',
        () => {
          setConfirmModal((prev) => ({ ...prev, isOpen: false }));
          toast.success('작성이 취소되었습니다');
          clearCommitSelection();
          // 잠시 리스너 해제 후 실제 뒤로가기
          if (popstateHandlerRef.current) {
            window.removeEventListener('popstate', popstateHandlerRef.current as any);
          }
          navigate(-1);
          // 뒤로간 이후 현재 페이지로 다시 올 경우를 대비해 재등록
          setTimeout(() => {
            if (popstateHandlerRef.current) {
              window.addEventListener('popstate', popstateHandlerRef.current as any);
            }
          }, 0);
        }
      );
    };
    popstateHandlerRef.current = handlePopState as any;
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [title, content, navigate]);

  // 페이지를 벗어날 때(컴포넌트 언마운트) 커밋 목록/선택 초기화
  useEffect(() => {
    return () => {
      clearCommitSelection();
    };
  }, []);

  // 키보드 단축키 지원: ctrl+enter 누르면 요약, 질문 생성!
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'Enter':
            e.preventDefault();
            if (!isLoadingAI) {
              if (!isAIContentGenerated) {
                if (!selectedProjectId) {
                  toast.error('프로젝트를 선택해주세요');
                  return;
                }
                setIsCommitModalOpen(true);
                fetchCommitList(selectedProjectId);
              } else {
                generateAdditionalQuestion();
              }
            }
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [title, content, isAIContentGenerated, isSubmitting, isLoadingAI]);

  // ✨ 질문들을 마크다운 끝에 자동 추가
  // useEffect(() => {
  //   const validQuestions = (questions || []).filter(
  //     (q) => typeof q === 'string' && q.trim() !== ''
  //   );
  //   if (validQuestions.length > 0) {
  //     const questionsMarkdown =
  //       `\n\n## 🤔 생각해볼 질문들\n\n` +
  //       validQuestions
  //         .map((q, i) => `${i + 1}. ${q}\n\n   *답변:* \n\n`)
  //         .join('');

  //     setContent((prevContent) => {
  //       const contentWithoutQuestions = prevContent.replace(
  //         /\n\n## 🤔 생각해볼 질문들[\s\S]*$/,
  //         ''
  //       );
  //       return contentWithoutQuestions + questionsMarkdown;
  //     });
  //   }
  // }, [questions]);

  // 프로젝트 목록 가져오기 및 초기 선택 적용
  useEffect(() => {
    const fetchProjects = () => {
      setIsLoadingProjects(true);
      projectService.getProjects(
        (data) => {
          setProjects(data);
          // ProjectDetail에서 넘어온 사전 선택 적용
          const state = location.state as { devlogProjectId?: number } | null;
          const preselectId = state?.devlogProjectId;
          if (
            preselectId &&
            data.some((p) => p.devlogProjectId === preselectId)
          ) {
            setSelectedProjectId(preselectId);
          }
        },
        (error) => {
          console.error('프로젝트 목록 조회 실패:', error);
          toast.error('프로젝트 목록을 불러오는데 실패했습니다');
        }
      );
      setIsLoadingProjects(false);
    };

    fetchProjects();
  }, [location.state]);

  // 드롭다운 외부 클릭 시 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.project-dropdown')) {
        setIsProjectDropdownOpen(false);
      }
    };

    if (isProjectDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isProjectDropdownOpen]);
  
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
    // 우선순위: 서버 응답 상태코드 → 에러 메시지에서 추출 → 네트워크 오류 → 기본 메시지
    let statusCode: number | null = null;

    // ApiErrorResponse 형태 (status가 문자열)
    if (
      typeof error?.status === 'string' ||
      typeof error?.status === 'number'
    ) {
      const parsed = parseInt(String(error.status), 10);
      if (!Number.isNaN(parsed)) statusCode = parsed;
    }

    // 메시지에 포함된 HTTP 코드 패턴 처리
    if (statusCode === null && typeof error?.message === 'string') {
      const match = error.message.match(/HTTP\s*Error:\s*(\d{3})/i);
      if (match) statusCode = parseInt(match[1], 10);
    }

    if (statusCode !== null) {
      switch (statusCode) {
        case 400:
          toast.error('입력 정보를 확인해주세요');
          return;
        case 401:
          toast.error('로그인이 필요합니다');
          return;
        case 403:
          toast.error('권한이 없습니다');
          return;
        case 404:
          toast.error('리소스를 찾을 수 없습니다');
          return;
        case 429:
          toast.error('요청이 너무 많습니다. 잠시 후 다시 시도해주세요');
          return;
        case 500: {
          const msg = String(error?.message ?? '');
          const noCommitsMsgIncluded =
            msg.includes('프리뷰 생성에 실패') &&
            msg.includes('기간 내 사용될 커밋이 없어서');
          const noAdditionalCommitsMsgIncluded =
            msg.includes('프리뷰 생성에 실패') &&
            msg.includes('분석할 커밋 데이터가 없습니다');
          const tooLargeCommitMsgIncluded =
            msg.includes('프리뷰 생성에 실패') &&
            (msg.includes('커밋 데이터가 너무 많습니다') || msg.includes('request entity too large'));
          if (noCommitsMsgIncluded) {
            toast.error('48시간 이내에 추가한 커밋이 없습니다.');
            return;
          }
          if (tooLargeCommitMsgIncluded) {
            // 커밋 선택 모달 열고 커밋 목록 조회
            toast.error(
              '커밋 내용이 너무 많습니다. 커밋을 더 적게 선택해 주세요.'
            );
            if (!selectedProjectId) {
              toast.error('프로젝트를 선택해주세요');
              return;
            }
            setIsCommitModalOpen(true);
            fetchCommitList(selectedProjectId);
            return;
          }
          if (noAdditionalCommitsMsgIncluded) {
            toast.error('마지막 개발일지 생성 이후 추가한 커밋이 없습니다.');
            return;
          }
          toast.error('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요');
          return;
        }
        default:
          toast.error('오류가 발생했습니다. 다시 시도해주세요');
          return;
      }
    }

    // 네트워크 오류 처리
    if (error?.code === 'ERR_NETWORK' || error?.message === '서버 연결 실패') {
      toast.error('네트워크 연결을 확인해주세요');
      return;
    }

    // 기본 메시지
    // toast.error('오류가 발생했습니다. 다시 시도해주세요');
  };

  // 커밋 목록 조회
  const fetchCommitList = (projectId: number) => {
    setIsLoadingCommitList(true);
    devlogService.getCommitList(
      projectId,
      (data) => {
        setCommitList(data.data.commits ?? []);
        setIsLoadingCommitList(false);
      },
      (error) => {
        setIsLoadingCommitList(false);
        toast.error('커밋 목록을 불러오지 못했습니다');
        handleApiError(error);
      }
    );
  };

  // 최초 생성 플로우: 커밋 선택 모달 오픈 후 선택 확인 시 생성 진행
  const openCommitSelectForGenerate = () => {
    if (!selectedProjectId) {
      toast.error('프로젝트를 선택해주세요');
      return;
    }
    setIsCommitModalOpen(true);
    fetchCommitList(selectedProjectId);
  };

  // 선택 커밋으로 AI 요약/질문 다시 생성
  const handleCommitSelectConfirm = (selectedCommitHashes: string[]) => {
    if (!selectedProjectId) {
      toast.error('프로젝트를 선택해주세요');
      return;
    }
    if (!isOnline) {
      toast.error('네트워크 연결을 확인해주세요');
      return;
    }

    if (!selectedCommitHashes || selectedCommitHashes.length === 0) {
      toast.error('최소 한 개의 커밋을 선택해주세요');
      return;
    }

    setIsLoadingAI(true);
    setLoadingType('initial');

    const aiRequest: AiRequest = {
      devlogProjectId: selectedProjectId,
      prompt: '',
      selectedCommitHashes: selectedCommitHashes,
    };

    devlogService.postAiPreview(
      aiRequest,
      (data) => {
        if (data.message === '개발일지 생성 및 AI 요약/질문 완료') {
          const receivedTags = (data.data.tags || []) as string[];
          const normalizedTags = receivedTags
            .map((t) => (typeof t === 'string' ? t.trim() : ''))
            .filter((t) => t);
          if (normalizedTags.length > 0) {
            setTags((prev) => {
              const existing = new Set(prev.map((t) => t.toLowerCase()));
              const merged: string[] = [...prev];
              normalizedTags.forEach((t) => {
                if (!existing.has(t.toLowerCase())) merged.push(t);
              });
              return merged;
            });
          }
          
          const questionsArray = (Array.isArray(data.data.questions) ? data.data.questions : [data.data.questions])
            .filter((q: unknown) => typeof q === 'string' && q.trim() !== '') 
            .map((q: string) => q.replace(/`/g, "'")) as string[];
    
          const summary = data.data.summary;
          const summaryContent = Array.isArray(summary)
            ? `# 💡 요약\n\n${summary.map((s: string) => `- ${s.replace(/`/g, "'")}`).join('\n')}`
            : (summary ? `# 💡 요약\n\n${summary.replace(/`/g, "'")}` : '');
    
          // 요약 + (문서 끝) 질문 블록 추가
          const nextDoc = appendInitialQuestionsAtEnd(summaryContent, questionsArray);
          setContent(nextDoc);
          setQuestions(questionsArray);
    
          setIsAIContentGenerated(true);
          toast.success('선택한 커밋으로 AI가 요약/질문을 생성했습니다! 🎉');
          setIsCommitModalOpen(false);
        }
        setIsLoadingAI(false);
      },
      (error) => {
        handleApiError(error);
        setIsLoadingAI(false);
      }
    );
  };

  // (최초 생성은 커밋 선택 모달을 통해 진행)

  // ✨ 추가 질문 생성
  const generateAdditionalQuestion = async () => {
    if (!isOnline) {
      toast.error('네트워크 연결을 확인해주세요');
      return;
    }

    if (!selectedProjectId) {
      toast.error('프로젝트를 선택해주세요');
      return;
    }

    setLoadingType('additional');
    setIsLoadingAI(true);
    try {
      devlogService.postAiQuestion(
        {
          devlogProjectId: selectedProjectId,
          prompt: '',
          selectedCommitHashes: selectedCommitHashes,
        },
        (data) => {
          if (data.message === '질문 한개 생성 성공') {
            const q = String(data.data.question || '').trim().replace(/`/g, "'");
            if (q) {
              setQuestions((prev) => {
                const next = [...prev, q];
                // 문서 맨 끝에만 추가 (기존 본문 보존)
                setContent((prevDoc) => appendOneQuestionAtEnd(prevDoc, q, next.length));
                return next;
              });
            }
            toast.success('새로운 질문이 추가되었습니다! 💡');
          }
          setIsLoadingAI(false);
        },
        (error) => {
          handleApiError(error);
          setIsLoadingAI(false);
        }
      );
    } catch (error) {
      handleApiError(error);
      setIsLoadingAI(false);
    }
  };

  // ✨ 개발일지 저장
  const handleSubmit = async () => {
    if (!title.trim() || !content.trim() || isSubmitting) return;

    if (!selectedProjectId) {
      toast.error('프로젝트를 선택해주세요');
      return;
    }

    if (!isOnline) {
      toast.error('네트워크 연결을 확인해주세요');
      return;
    }

    const devLogData = {
      devlogProjectId: selectedProjectId,
      title,
      tags: tags.filter((tag) => tag.trim() !== ''),
      content,
      selectedCommitHashes: selectedCommitHashes,
    };

    setIsSubmitting(true);
    try {
      devlogService.postDevlog(
        devLogData,
        () => {
          toast.success('개발일지가 저장되었습니다! 🎉');
          clearCommitSelection();
          // 저장 직후 최신 목록 재조회 후 이동하여 즉시 반영
          devlogService.getDevlogs(
            (data) => {
              setDevlogs(data);
              navigate(`/projects/${selectedProjectId}`);
            },
            () => {
              navigate(`/projects/${selectedProjectId}`);
            }
          );
          userService.stamp(
            (data) => {
              setStamps(data);
            },
            (error) => {
              console.error('고양이 발바닥 도장 목록 조회 실패:', error);
            }
          );
        },
        (error) => {
          handleApiError(error);
        }
      );
    } catch (error) {
      // handleApiError(error, '개발일지 저장');
      handleApiError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ✨ 취소 처리 함수
  const handleCancel = () => {
    if (title.trim() || content.trim()) {
      showConfirmModal(
        '작성 취소',
        '작성 중인 내용이 있습니다. 정말 나가시겠습니까?',
        () => {
          setConfirmModal((prev) => ({ ...prev, isOpen: false }));
          toast.success('작성이 취소되었습니다');
          clearCommitSelection();
          navigate(-1);
        }
      );
    } else {
      clearCommitSelection();
      navigate(-1);
    }
  };

  return (
    <>
      {isLoadingAI && <LoadingScreen type={loadingType} />}

      <NetworkStatus />

      {/* toast 알림은 react-toastify 사용 (별도 컴포넌트 없음) */}

      {/* 커밋 선택 모달 */}
      <CommitSelectModal
        isOpen={isCommitModalOpen}
        onClose={() => setIsCommitModalOpen(false)}
        commits={commitList}
        isLoading={isLoadingCommitList}
        onConfirm={handleCommitSelectConfirm}
      />

      {/* organisms/ConfirmModal 사용 (포커스 트랩 포함) */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title='작성 취소'
        message={confirmModal.message}
        confirmText='나가기'
        cancelText='계속 작성'
        confirmColor='primary'
      />
      <SEO
        title='개발일지 작성 | Loggle'
        description='새로운 개발일지를 작성하세요.'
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
        <div className='flex-1 min-w-0 px-4 lg:px-8 py-6 h-screen overflow-y-auto'>
          {/* 모바일 메뉴 버튼 */}
          <Button
            variant='icon'
            onClick={() => setIsSidebarOpen(true)}
            className='lg:hidden mb-2'
          >
            <IoMdMenu className='w-6 h-6' />
          </Button>

          {/* 헤더 */}
          <div className='sticky top-0 z-10 bg-base-white rounded-xl p-6 mb-6 shadow-sm'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-4'>
                <Button
                  variant='icon'
                  onClick={handleCancel}
                  className='p-2 hover:bg-transparent'
                >
                  <IoArrowBack className='w-5 h-5' />
                </Button>
                <div>
                  <h1 className='text-2xl font-bold text-base-foreground'>
                    개발일지 작성하기
                  </h1>
                  <p className='text-base-muted mt-1'>
                    오늘 학습한 내용과 개발 경험을 기록해보세요.
                  </p>
                </div>
              </div>

              <div className='flex items-center gap-3 flex-wrap'>
                {!isAIContentGenerated ? (
                  <Button
                    size='md'
                    color='primary'
                    onClick={openCommitSelectForGenerate}
                    disabled={isLoadingAI}
                  >
                    AI 요약 및 질문 생성하기
                  </Button>
                ) : (
                  <Button
                    size='md'
                    color='primary'
                    onClick={generateAdditionalQuestion}
                    disabled={isLoadingAI}
                  >
                    💡 질문 추가하기
                  </Button>
                )}

                <Button size='md' color='muted' onClick={handleCancel}>
                  취소
                </Button>

                <Button
                  size='md'
                  color='primary'
                  onClick={handleSubmit}
                  disabled={
                    !title.trim() ||
                    !content.trim() ||
                    isLoadingAI ||
                    isSubmitting
                  }
                >
                  {isSubmitting ? '저장 중...' : '작성 완료'}
                </Button>
              </div>
            </div>
          </div>

          {/* 메인 폼 */}
          <div className='bg-base-white rounded-xl p-6 shadow-sm'>
            <div className='space-y-6'>
              {/* 프로젝트 선택 드롭다운 */}
              <div>
                <label className='block text-base font-medium text-base-foreground mb-3'>
                  프로젝트 선택
                </label>
                <div className='relative project-dropdown'>
                  <button
                    type='button'
                    onClick={() => {
                      if (!isProjectLocked) {
                        setIsProjectDropdownOpen(!isProjectDropdownOpen);
                      }
                    }}
                    disabled={isLoadingProjects || isProjectLocked}
                    className={`w-full flex items-center justify-between px-4 py-3 border rounded-lg 
    ${isProjectLocked ? 'bg-gray-100 cursor-not-allowed' : 'bg-base-white hover:border-primary'}
  `}
                  >
                    <span
                      className={
                        selectedProjectId
                          ? 'text-base-foreground'
                          : 'text-base-muted'
                      }
                    >
                      {selectedProjectId
                        ? projects.find(
                            (p) => p.devlogProjectId === selectedProjectId
                          )?.title
                        : '프로젝트를 선택해주세요'}
                    </span>
                    {!isProjectLocked && (
                      <IoChevronDown
                        className={`w-5 h-5 text-base-muted transition-transform ${
                          isProjectDropdownOpen ? 'rotate-180' : ''
                        }`}
                      />
                    )}
                  </button>

                  {isProjectLocked && selectedProjectId && (
                    <p className='text-xs text-base-muted mt-2'>
                      이 개발일지는 "
                      {
                        projects.find(
                          (p) => p.devlogProjectId === selectedProjectId
                        )?.title
                      }
                      " 프로젝트에서 작성 가능합니다.
                    </p>
                  )}

                  {isProjectDropdownOpen && (
                    <div
                      className='absolute z-10 w-full mt-1 bg-base-white border border-base-muted rounded-lg shadow-lg max-h-60 overflow-y-auto'
                      role='listbox'
                      aria-label='프로젝트 목록'
                    >
                      {isLoadingProjects ? (
                        <div className='px-4 py-3 text-center text-base-muted'>
                          프로젝트 목록을 불러오는 중...
                        </div>
                      ) : projects.length === 0 ? (
                        <div className='px-4 py-3 text-center text-base-muted'>
                          프로젝트가 없습니다
                        </div>
                      ) : (
                        projects.map((project) => (
                          <button
                            key={project.devlogProjectId}
                            type='button'
                            onClick={() => {
                              setSelectedProjectId(project.devlogProjectId);
                              setIsProjectDropdownOpen(false);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedProjectId(project.devlogProjectId);
                                setIsProjectDropdownOpen(false);
                              }
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-base-muted-30 transition-colors ${
                              selectedProjectId === project.devlogProjectId
                                ? 'bg-primary text-base-white'
                                : 'text-base-foreground'
                            }`}
                            role='option'
                            aria-selected={
                              selectedProjectId === project.devlogProjectId
                            }
                          >
                            <div className='font-medium'>{project.title}</div>
                            {project.description && (
                              <div
                                className={`text-sm mt-1 ${
                                  selectedProjectId === project.devlogProjectId
                                    ? 'text-base-white/80'
                                    : 'text-base-muted'
                                }`}
                              >
                                {project.description}
                              </div>
                            )}
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* 제목 입력 */}
              <Input
                id='devlog-title'
                name='title'
                label='제목'
                value={title}
                onChange={(e) => {
                  const newTitle = e.target.value;
                  if (newTitle.length <= MAX_TITLE_LENGTH) {
                    setTitle(newTitle);
                  } else {
                    toast.error(
                      `제목은 ${MAX_TITLE_LENGTH}자 이내로 입력해주세요`
                    );
                  }
                }}
                placeholder='개발일지 제목을 입력하세요'
                className='text-lg'
              />

              {/* 태그 입력칸 (무제한 추가/삭제) */}
              <div>
                <label
                  id='tags-label'
                  className='block text-base font-medium text-base-foreground mb-3'
                >
                  태그
                </label>

                {/* 태그 칩 */}
                <div className='flex flex-wrap gap-2 mb-3'>
                  {tags.length === 0 ? (
                    <span className='text-sm text-base-muted'>
                      태그가 없습니다. 아래 입력창에 태그를 추가하세요.
                    </span>
                  ) : (
                    tags.map((tag, index) => (
                      <span
                        key={`${tag}-${index}`}
                        className='inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-base-muted-30 text-base-foreground border border-base-muted text-xs'
                      >
                        #{tag}
                        <button
                          type='button'
                          aria-label={`${tag} 태그 삭제`}
                          className='ml-1 hover:opacity-80'
                          onClick={() => {
                            setTags((prev) =>
                              prev.filter((_, i) => i !== index)
                            );
                          }}
                        >
                          <IoClose className='w-3.5 h-3.5' />
                        </button>
                      </span>
                    ))
                  )}
                </div>

                {/* 태그 추가 입력 */}
                <div className='flex items-center gap-2'>
                  <input
                    type='text'
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const value = newTag.trim();
                        if (!value) return;
                        if (value.length > 20) {
                          toast.error('태그는 20자 이내로 입력해주세요');
                          return;
                        }
                        if (tags.includes(value)) {
                          toast.success('이미 추가된 태그입니다');
                          return;
                        }
                        setTags((prev) => [...prev, value]);
                        setNewTag('');
                      }
                    }}
                    placeholder='태그를 입력하고 Enter를 눌러 추가'
                    aria-labelledby='tags-label'
                    aria-label='새 태그 입력'
                    maxLength={50}
                    className='flex-1 px-3 py-2 border border-base-muted rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary text-sm'
                  />
                  <Button
                    size='sm'
                    color='primary'
                    onClick={() => {
                      const value = newTag.trim();
                      if (!value) return;
                      if (value.length > 20) {
                        toast.error('태그는 20자 이내로 입력해주세요');
                        return;
                      }
                      if (tags.includes(value)) {
                        toast.success('이미 추가된 태그입니다');
                        return;
                      }
                      setTags((prev) => [...prev, value]);
                      setNewTag('');
                    }}
                  >
                    추가
                  </Button>
                </div>
                <p className='text-xs text-base-muted mt-2'>
                  예: React, TypeScript, 알고리즘 등 (각 태그는 20자 이내)
                </p>
              </div>

              {/* AI 질문 생성 안내 */}
              {questions.length > 0 && (
                <div className='flex justify-between items-center p-3 bg-primary-bg rounded-lg'>
                  <span className='text-sm text-primary-dark'>
                    💡 AI가 생성한 질문이 마크다운에 추가되었습니다.
                  </span>
                </div>
              )}

              {/* 마크다운 에디터 + 프리뷰 */}
              <div>
                <label
                  htmlFor='content-textarea'
                  className='block text-base font-medium text-base-foreground mb-4'
                >
                  내용
                </label>

                {/* 모바일/태블릿: 탭 전환 */}
                <div className='lg:hidden mb-3'>
                  <div className='inline-flex rounded-lg border border-base-muted overflow-hidden'>
                    <button
                      type='button'
                      onClick={() => setActivePane('editor')}
                      className={`px-3 py-1.5 text-sm ${
                        activePane === 'editor' ? 'bg-primary text-base-white' : 'bg-base-white text-base-foreground'
                      }`}
                    >
                      입력
                    </button>
                    <button
                      type='button'
                      onClick={() => setActivePane('preview')}
                      className={`px-3 py-1.5 text-sm border-l border-base-muted ${
                        activePane === 'preview' ? 'bg-primary text-base-white' : 'bg-base-white text-base-foreground'
                      }`}
                    >
                      미리보기
                    </button>
                  </div>
                </div>

                {/* 모바일/태블릿: 단일 뷰 */}
                {activePane === 'editor' && (
                  <div className='lg:hidden flex flex-col'>
                    <div className='flex items-center justify-between mb-3'>
                      <span className='text-sm font-medium text-base-foreground'>마크다운 입력</span>
                      <span className='text-xs text-base-muted'>{content.length} 글자</span>
                    </div>
                    <textarea
                      id='content-textarea'
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder='마크다운으로 내용을 작성하세요...'
                      className='w-full p-4 border border-base-muted rounded-lg outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary font-mono text-sm leading-relaxed min-h-[320px] sm:min-h-[380px] md:min-h-[440px]'
                    />
                  </div>
                )}

                {activePane === 'preview' && (
                  <div className='lg:hidden flex flex-col'>
                    <div className='flex items-center justify-between mb-3'>
                      <span className='text-sm font-medium text-base-foreground'>미리보기</span>
                      <span className='text-xs text-base-muted'>실시간 렌더링</span>
                    </div>
                    <div className='border border-base-muted rounded-lg p-4 overflow-y-auto bg-base-muted-30 min-h-[320px] sm:min-h-[380px] md:min-h-[440px]'>
                      {content.trim() ? (
                        <article
                        className="markdown-body max-w-none p-4 md:p-6 rounded-xl bg-white"
                        style={{ tabSize: 2 }}               
                      >
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm, remarkBreaks]}
                          rehypePlugins={[
                            rehypeSlug,
                            [rehypeAutolinkHeadings, { behavior: 'append' }],
                            [rehypeHighlight, { ignoreMissing: true }],
                          ] as any}
                        >
                          {content}
                        </ReactMarkdown>
                      </article>
                      
                        // <div className='prose prose-sm max-w-none'>
                        //   <ReactMarkdown
                        //     remarkPlugins={[remarkGfm]}
                        //     rehypePlugins={[rehypeHighlight]}
                        //     components={{
                        //       h1: ({ children }) => (
                        //         <h1 className='text-2xl font-bold text-base-foreground mb-4 border-b pb-2'>{children}</h1>
                        //       ),
                        //       h2: ({ children }) => (
                        //         <h2 className='text-xl font-semibold text-base-foreground mb-3 mt-6'>{children}</h2>
                        //       ),
                        //       h3: ({ children }) => (
                        //         <h3 className='text-lg font-medium text-base-foreground mb-2 mt-4'>{children}</h3>
                        //       ),
                        //       p: ({ children }) => (
                        //         <p className='text-base-foreground mb-4 leading-relaxed'>{children}</p>
                        //       ),
                        //       code: ({ inline, children }: any) =>
                        //         inline ? (
                        //           <code className='bg-base-muted px-1.5 py-0.5 rounded text-sm font-mono text-base-foreground'>{children}</code>
                        //         ) : (
                        //           <pre className='bg-base-black text-base-white p-4 rounded-lg overflow-x-auto mb-4'>
                        //             <code className='font-mono text-sm'>{children}</code>
                        //           </pre>
                        //         ),
                        //       ul: ({ children }) => (
                        //         <ul className='list-disc list-inside mb-4 space-y-1 text-base-foreground'>{children}</ul>
                        //       ),
                        //       ol: ({ children }) => (
                        //         <ol className='list-decimal list-inside mb-4 space-y-1 text-base-foreground'>{children}</ol>
                        //       ),
                        //       blockquote: ({ children }) => (
                        //         <blockquote className='border-l-4 border-base-muted pl-4 italic text-base-muted mb-4'>{children}</blockquote>
                        //       ),
                        //       strong: ({ children }) => (
                        //         <strong className='font-semibold text-base-foreground'>{children}</strong>
                        //       ),
                        //     }}
                        //   >
                        //     {content}
                        //   </ReactMarkdown>
                        // </div>
                      ) : (
                        <div className='flex items-center justify-center h-full text-base-muted'>
                          <div className='text-center'>
                            <div className='text-4xl mb-2'>📝</div>
                            <p className='text-sm'>마크다운을 입력하면</p>
                            <p className='text-sm'>실시간으로 미리보기가 표시됩니다</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 데스크톱: 양쪽 컬럼 */}
                <div className='hidden lg:grid grid-cols-2 gap-6 min-h-[600px]'>
                  <div className='flex flex-col'>
                    <div className='flex items-center justify-between mb-3'>
                      <span className='text-sm font-medium text-base-foreground'>마크다운 입력</span>
                      <span className='text-xs text-base-muted'>{content.length} 글자</span>
                    </div>
                    <textarea
                      id='content-textarea'
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder='마크다운으로 내용을 작성하세요...'
                      className='flex-1 w-full p-4 border border-base-muted rounded-lg outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary font-mono text-sm leading-relaxed'
                    />
                  </div>
                  <div className='flex flex-col'>
                    <div className='flex items-center justify-between mb-3'>
                      <span className='text-sm font-medium text-base-foreground'>미리보기</span>
                      <span className='text-xs text-base-muted'>실시간 렌더링</span>
                    </div>
                    <div className='flex-1 border border-base-muted rounded-lg overflow-y-auto bg-base-muted-30'>
                      {content.trim() ? (
                        <article className="velog-markdown-body max-w-none p-6">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm, remarkBreaks]}
                            rehypePlugins={[
                              rehypeSlug,
                              [rehypeAutolinkHeadings, { behavior: 'append' }],
                              [rehypeHighlight, { ignoreMissing: true }],
                            ] as any}
                            components={{
                              h1: ({ children }) => (
                                <h1 className='text-3xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200 leading-tight'>{children}</h1>
                              ),
                              h2: ({ children }) => (
                                <h2 className='text-2xl font-bold text-gray-900 mb-4 mt-8 leading-tight'>{children}</h2>
                              ),
                              h3: ({ children }) => (
                                <h3 className='text-xl font-semibold text-gray-900 mb-3 mt-6 leading-tight'>{children}</h3>
                              ),
                              h4: ({ children }) => (
                                <h4 className='text-lg font-semibold text-gray-900 mb-2 mt-4 leading-tight'>{children}</h4>
                              ),
                              p: ({ children }) => (
                                <p className='text-gray-700 mb-4 leading-relaxed text-base'>{children}</p>
                              ),
                              code: ({ inline, className, children, ...props }: any) => {
                                const match = /language-(\w+)/.exec(className || '');
                                return !inline && match ? (
                                  <div className='relative mb-4'>
                                    <pre className='bg-gray-50 border border-gray-200 rounded-lg p-4 overflow-x-auto'>
                                      <code 
                                        className={`${className} text-sm font-mono leading-relaxed`} 
                                        {...props}
                                      >
                                        {children}
                                      </code>
                                    </pre>
                                  </div>
                                ) : (
                                  <code 
                                    className='bg-gray-100 text-pink-600 px-1.5 py-0.5 rounded text-sm font-mono' 
                                    {...props}
                                  >
                                    {children}
                                  </code>
                                );
                              },
                              ul: ({ children }) => (
                                <ul className='list-disc ml-6 mb-4 space-y-2 text-gray-700'>{children}</ul>
                              ),
                              ol: ({ children }) => (
                                <ol className='list-decimal ml-6 mb-4 space-y-2 text-gray-700'>{children}</ol>
                              ),
                              li: ({ children }) => (
                                <li className='leading-relaxed'>{children}</li>
                              ),
                              blockquote: ({ children }) => (
                                <blockquote className='border-l-4 border-gray-300 bg-gray-50 pl-4 py-2 mb-4 italic text-gray-600 rounded-r-lg'>
                                  {children}
                                </blockquote>
                              ),
                              strong: ({ children }) => (
                                <strong className='font-semibold text-gray-900'>{children}</strong>
                              ),
                              em: ({ children }) => (
                                <em className='italic text-gray-700'>{children}</em>
                              ),
                              a: ({ children, href }) => (
                                <a 
                                  href={href} 
                                  className='text-blue-600 hover:text-blue-800 underline decoration-1 underline-offset-2 transition-colors'
                                  target='_blank'
                                  rel='noopener noreferrer'
                                >
                                  {children}
                                </a>
                              ),
                              img: ({ src, alt }) => (
                                <div className='mb-4'>
                                  <img 
                                    src={src} 
                                    alt={alt} 
                                    className='max-w-full h-auto rounded-lg shadow-sm border border-gray-200'
                                  />
                                </div>
                              ),
                              table: ({ children }) => (
                                <div className='overflow-x-auto mb-4'>
                                  <table className='min-w-full border border-gray-200 rounded-lg overflow-hidden'>
                                    {children}
                                  </table>
                                </div>
                              ),
                              th: ({ children }) => (
                                <th className='bg-gray-50 border-b border-gray-200 px-4 py-2 text-left font-semibold text-gray-900'>
                                  {children}
                                </th>
                              ),
                              td: ({ children }) => (
                                <td className='border-b border-gray-100 px-4 py-2 text-gray-700'>
                                  {children}
                                </td>
                              ),
                              hr: () => (
                                <hr className='border-0 border-t border-gray-200 my-8' />
                              ),
                            }}
                          >
                            {content}
                          </ReactMarkdown>
                        </article>
                      ) : (
                        <div className='flex items-center justify-center h-full text-base-muted'>
                          <div className='text-center'>
                            <div className='text-4xl mb-2'>📝</div>
                            <p className='text-sm'>마크다운을 입력하면</p>
                            <p className='text-sm'>실시간으로 미리보기가 표시됩니다</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 마크다운 도움말 */}
                <details className='mt-6'>
                  <summary className='cursor-pointer text-sm text-base-muted hover:text-base-foreground select-none'>
                    💡 마크다운 사용법 보기
                  </summary>
                  <div className='mt-3 p-4 bg-base-muted-30 rounded-lg text-xs text-base-foreground space-y-2'>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                      <div>
                        <p>
                          <code className='px-2 py-1 rounded'>
                            # 제목
                          </code>{' '}
                          → 큰 제목
                        </p>
                        <p>
                          <code className='px-2 py-1 rounded'>
                            ## 부제목
                          </code>{' '}
                          → 중간 제목
                        </p>
                        <p>
                          <code className='px-2 py-1 rounded'>
                            **굵은글씨**
                          </code>{' '}
                          → <strong>굵은 텍스트</strong>
                        </p>
                        <p>
                          <code className='px-2 py-1 rounded'>
                            *기울임*
                          </code>{' '}
                          → <em>기울임 텍스트</em>
                        </p>
                      </div>
                      <div>
                        <p>
                          <code className='px-2 py-1 rounded'>
                            `코드`
                          </code>{' '}
                          → 인라인 코드
                        </p>
                        <p>
                          <code className='px-2 py-1 rounded'>
                            - 목록
                          </code>{' '}
                          → 불순서 목록
                        </p>
                        <p>
                          <code className='px-2 py-1 rounded'>
                            1. 번호
                          </code>{' '}
                          → 순서 목록
                        </p>
                        <p>
                          <code className='px-2 py-1 rounded'>
                            &gt; 인용
                          </code>{' '}
                          → 인용구
                        </p>
                      </div>
                    </div>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DevlogCreate;
