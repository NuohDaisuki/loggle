import { Folder } from '../atoms/Folder';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ProjectItem } from '@/types/project';
import { projectService } from '@/services/projectService';
interface ProjectFoldersProps {
  projects?: ProjectItem[]; // 선택적으로 변경
}

const ProjectFolders = ({ projects: propProjects }: ProjectFoldersProps) => {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate(); // ✅ 페이지 이동 훅
  const trackRef = useRef<HTMLDivElement | null>(null);
  const isDownRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const [showLeftFade, setShowLeftFade] = useState(false);
  const [showRightFade, setShowRightFade] = useState(false);
  const intervalRef = useRef<number | null>(null);

  // API에서 프로젝트 데이터 가져오기
  useEffect(() => {
    // props로 받은 프로젝트가 있으면 사용, 없으면 API 호출
    if (propProjects && propProjects.length > 0) {
      setProjects(propProjects);
      return;
    }

    setIsLoading(true);
    setError(null);

    projectService.getProjects(
      (data) => {
        console.log('프로젝트 목록 로드 성공:', data);
        setProjects(data);
        setIsLoading(false);
      },
      (error) => {
        console.error('프로젝트 목록 로드 실패:', error);
        setError('프로젝트 목록을 불러오는데 실패했습니다.');
        setIsLoading(false);
      }
    );
  }, [propProjects]);

  // 드래그 스크롤 핸들러 (마우스)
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
    const walk = (x - startXRef.current) * 1; // 감도
    track.scrollLeft = scrollLeftRef.current - walk;
  };

  // 드래그 스크롤 핸들러 (터치)
  const touchStartX = useRef(0);
  const touchScrollLeft = useRef(0);
  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    touchStartX.current = e.touches[0].pageX - track.getBoundingClientRect().left;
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
    // 터치 종료 시 자동 스크롤 재개
    startAutoScroll();
  };

  // 스크롤 위치에 따른 페이드 표시
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const updateFade = () => {
      const atStart = track.scrollLeft <= 0;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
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
  }, [projects]);

  // 자동 스크롤: 한 카드씩 천천히 이동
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
    stopAutoScroll();
    intervalRef.current = window.setInterval(() => {
      if (isDownRef.current) return; // 드래그 중에는 멈춤
      const track = trackRef.current;
      if (!track) return;
      const step = getStepSize();
      if (step <= 0) return;

      const nextLeft = track.scrollLeft + step;
      const nearEnd = nextLeft + track.clientWidth >= track.scrollWidth - step;
      track.scrollTo({ left: nextLeft, behavior: 'smooth' });

      if (nearEnd) {
        // 자연스럽게 끝까지 이동한 뒤 처음으로 점프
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
  }, [projects.length]);

  // 로딩 상태
  if (isLoading) {
    return (
      <div className='flex justify-center items-center h-32'>
        <div className='text-gray-500'>프로젝트 목록을 불러오는 중...</div>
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

  // 프로젝트가 없는 경우
  if (projects.length === 0) {
    return (
      <div className='flex justify-center items-center h-32'>
        <div className='text-gray-500'>프로젝트가 없습니다.</div>
      </div>
    );
  }

  return (
    <div className='relative'>
      {/* 가로 스크롤 + 드래그 영역 (스냅 + 부드러운 스크롤 + 커스텀 스크롤바) */}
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
        {projects.map((project, index) => (
          <Folder
            key={project.projectId || `project-${index}`}
            color='amber'
            size='xl'
            onClick={() => navigate(`/devlog-projects/${project.projectId}`)}
            className='m-1 flex-shrink-0 cursor-pointer transform hover:scale-105 transition-all duration-200 hover:shadow-lg w-[clamp(9rem,22vw,14rem)] snap-start'
          >
            <div className='flex flex-col w-full h-full'>
              <div className='flex-1 flex items-center justify-center mb-2'>
                <div className='relative'>
                  <img
                    src='cats/cat1.png'
                    width={32}
                    height={32}
                    alt={project.title}
                    className='rounded-full'
                  />
                  <div className='absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full border-2 border-white'></div>
                </div>
              </div>
              <div className='text-center'>
                <span className='text-xs font-medium text-gray-700 leading-tight line-clamp-1'>
                  {project.title}
                </span>
              </div>
            </div>
          </Folder>
        ))}
      </div>

      {/* 좌/우 페이드 오버레이 */}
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

export default ProjectFolders;
