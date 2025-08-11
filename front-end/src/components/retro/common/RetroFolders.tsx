// components/organisms/RetroFolders.tsx
import { Folder } from '@/components/atoms/Folder';
import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { RetroFolder } from '@/types/retro';
import { retroService, getErrorMessage } from '@/services/retroService';

interface RetroFoldersProps {
  retroFolders?: RetroFolder[];
  retroProjectId?: number;
}

const RetroFolders = ({
  retroFolders: propRetroFolders,
  retroProjectId: propRetroProjectId,
}: RetroFoldersProps) => {
  const [retroFolders, setRetroFolders] = useState<RetroFolder[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId: string }>();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const isDownRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const [showLeftFade, setShowLeftFade] = useState(false);
  const [showRightFade, setShowRightFade] = useState(false);
  const intervalRef = useRef<number | null>(null);

  // 현재 프로젝트 ID 결정
  const currentRetroProjectId =
    propRetroProjectId || parseInt(projectId || '0');

  // 날짜 포맷팅 함수
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('ko-KR', {
        year: '2-digit',
        month: '2-digit',
        day: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  // API에서 회고 폴더 데이터 가져오기 (중복 제거)
  useEffect(() => {
    // props로 받은 회고 폴더가 있으면 사용, 없으면 API 호출
    if (propRetroFolders && propRetroFolders.length > 0) {
      setRetroFolders(propRetroFolders);
      return;
    }

    if (!currentRetroProjectId) {
      setError('프로젝트 ID가 없습니다.');
      return;
    }

    // async/await 방식으로 API 호출
    const fetchRetroFolders = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await retroService.getRetroFolders(currentRetroProjectId);
        console.log('회고 폴더 목록 로드 성공:', data);
        setRetroFolders(data);
      } catch (error) {
        console.error('회고 폴더 목록 로드 실패:', error);
        setError(getErrorMessage(error));
      } finally {
        setIsLoading(false);
      }
    };

    fetchRetroFolders();
  }, [propRetroFolders, currentRetroProjectId]);

  // 드래그 스크롤 핸들러들... (기존과 동일)
  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    isDownRef.current = true;
    startXRef.current = e.pageX - track.getBoundingClientRect().left;
    scrollLeftRef.current = track.scrollLeft;
  };

  const onMouseLeaveOrUp = () => {
    isDownRef.current = false;
    startAutoScroll();
  };

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDownRef.current) return;
    e.preventDefault();
    const track = trackRef.current;
    if (!track) return;
    const x = e.pageX - track.getBoundingClientRect().left;
    const walk = (x - startXRef.current) * 1;
    track.scrollLeft = scrollLeftRef.current - walk;
  };

  const touchStartX = useRef(0);
  const touchScrollLeft = useRef(0);

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    touchStartX.current =
      e.touches[0].pageX - track.getBoundingClientRect().left;
    touchScrollLeft.current = track.scrollLeft;
  };

  const onTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    const x = e.touches[0].pageX - track.getBoundingClientRect().left;
    const walk = (x - touchStartX.current) * 1;
    track.scrollLeft = touchScrollLeft.current - walk;
  };

  const onTouchEnd = () => {
    startAutoScroll();
  };

  // 스크롤 페이드 효과
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateFade = () => {
      const atStart = track.scrollLeft <= 0;
      const atEnd =
        track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
      setShowLeftFade(!atStart);
      setShowRightFade(!atEnd);
    };

    updateFade();
    track.addEventListener('scroll', updateFade, { passive: true } as any);
    window.addEventListener('resize', updateFade);

    return () => {
      track.removeEventListener('scroll', updateFade as any);
      window.removeEventListener('resize', updateFade);
    };
  }, [retroFolders]);

  // 자동 스크롤 관련 함수들
  const getStepSize = () => {
    const track = trackRef.current;
    if (!track) return 0;
    const children = track.children;
    if (children.length < 2) {
      return children[0]
        ? (children[0] as HTMLElement).getBoundingClientRect().width
        : 0;
    }
    const a = (children[0] as HTMLElement).getBoundingClientRect().left;
    const b = (children[1] as HTMLElement).getBoundingClientRect().left;
    const delta = Math.abs(b - a);
    return delta || (children[0] as HTMLElement).getBoundingClientRect().width;
  };

  const startAutoScroll = () => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
    }
    intervalRef.current = window.setInterval(() => {
      if (isDownRef.current) return;
      const track = trackRef.current;
      if (!track) return;
      const step = getStepSize();
      if (step <= 0) return;

      const nextLeft = track.scrollLeft + step;
      const nearEnd = nextLeft + track.clientWidth >= track.scrollWidth - step;
      track.scrollTo({ left: nextLeft, behavior: 'smooth' });

      if (nearEnd) {
        window.setTimeout(() => {
          track.scrollTo({ left: 0, behavior: 'auto' });
        }, 600);
      }
    }, 3000);
  };

  const stopAutoScroll = () => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    startAutoScroll();
    return stopAutoScroll;
  }, [retroFolders.length]);

  // 회고 폴더 클릭 핸들러
  const handleRetroFolderClick = (retroFolderId: number) => {
    navigate(
      `/projects/${currentRetroProjectId}/retro-folders/${retroFolderId}`
    );
  };

  // 로딩 상태
  if (isLoading) {
    return (
      <div className='flex justify-center items-center h-32'>
        <div className='text-base-muted'>회고 폴더 목록을 불러오는 중...</div>
      </div>
    );
  }

  // 에러 상태
  if (error) {
    return (
      <div className='flex justify-center items-center h-32'>
        <div className='text-red-500'>{error}</div>
      </div>
    );
  }

  // 회고 폴더가 없는 경우
  if (retroFolders.length === 0) {
    return (
      <div className='flex justify-center items-center h-32'>
        <div className='text-base-muted'>생성된 회고 폴더가 없습니다.</div>
      </div>
    );
  }

  return (
    <div className='relative'>
      <div
        ref={trackRef}
        className='pretty-scroll scrollbar-none flex items-stretch gap-4 overflow-x-auto px-1 md:px-2 cursor-grab active:cursor-grabbing select-none snap-x snap-mandatory scroll-smooth'
        onMouseDown={onMouseDown}
        onMouseLeave={onMouseLeaveOrUp}
        onMouseUp={onMouseLeaveOrUp}
        onMouseMove={onMouseMove}
        onMouseEnter={stopAutoScroll}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {retroFolders.map((folder, index) => (
          <Folder
            key={folder.retroFolderId || `retro-folder-${index}`}
            color='primary' // blue 대신 primary 사용 (또는 Folder에 blue 색상 추가)
            size='xl'
            onClick={() => handleRetroFolderClick(folder.retroFolderId)}
            className='m-1 flex-shrink-0 cursor-pointer transform hover:scale-105 transition-all duration-200 hover:shadow-lg w-[clamp(9rem,22vw,14rem)] snap-start'
          >
            <div className='flex flex-col w-full h-full'>
              <div className='flex-1 flex items-center justify-center mb-2'>
                <div className='relative'>
                  <div className='w-8 h-8 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm'>
                    <span className='text-lg'>📝</span>
                  </div>
                  <div className='absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border-2 border-white'></div>
                </div>
              </div>
              <div className='text-center space-y-1'>
                <span className='text-xs font-medium leading-tight line-clamp-1 block'>
                  {folder.title}
                </span>
                <span className='text-xs opacity-75 block'>
                  {formatDate(folder.createdAt)}
                </span>
              </div>
            </div>
          </Folder>
        ))}
      </div>

      {/* 페이드 오버레이 */}
      <div
        className={`pointer-events-none absolute left-0 top-0 h-full w-6 bg-gradient-to-r from-white to-transparent transition-opacity duration-200 ${
          showLeftFade ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        className={`pointer-events-none absolute right-0 top-0 h-full w-6 bg-gradient-to-l from-white to-transparent transition-opacity duration-200 ${
          showRightFade ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};

export default RetroFolders;
