import { Folder } from '../atoms/Folder';
import { useState, useEffect } from 'react';
import { IoChevronBack, IoChevronForward } from 'react-icons/io5';
import { useNavigate } from 'react-router-dom'; 
import type { ProjectItem } from '@/types/project';
import { projectService } from '@/services/projectService';
interface ProjectFoldersProps {
  projects?: ProjectItem[]; // 선택적으로 변경
}

const ProjectFolders = ({ projects: propProjects }: ProjectFoldersProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(5);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate(); // ✅ 페이지 이동 훅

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

  // 반응형으로 보여줄 아이템 개수 설정
  const updateItemsPerView = () => {
    const width = window.innerWidth;
    if (width < 640) {
      setItemsPerView(2); // sm 미만: 2개
    } else if (width < 768) {
      setItemsPerView(3); // md: 3개
    } else if (width < 1024) {
      setItemsPerView(4); // lg: 4개
    } else {
      setItemsPerView(5); // xl 이상: 5개
    }
  };

  // 컴포넌트 마운트 시와 리사이즈 시 아이템 개수 업데이트
  useEffect(() => {
    updateItemsPerView();

    const handleResize = () => {
      updateItemsPerView();
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // currentIndex가 새로운 itemsPerView에 맞게 조정
  useEffect(() => {
    const maxIndex = Math.max(0, projects.length - itemsPerView);
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [itemsPerView, currentIndex, projects.length]);

  const maxIndex = Math.max(0, projects.length - itemsPerView);

  const nextSlide = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  const visibleProjects = projects.slice(
    currentIndex,
    currentIndex + itemsPerView
  );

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
      {/* 화살표 버튼들 */}
      {currentIndex > 0 && (
        <button
          onClick={prevSlide}
          className='absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 z-10 w-8 h-8 bg-white rounded-full shadow-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors duration-200'
          aria-label='이전 프로젝트'
        >
          <IoChevronBack className='w-5 h-5 text-gray-600' />
        </button>
      )}

      {currentIndex < maxIndex && (
        <button
          onClick={nextSlide}
          className='absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 z-10 w-8 h-8 bg-white rounded-full shadow-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors duration-200'
          aria-label='다음 프로젝트'
        >
          <IoChevronForward className='w-5 h-5 text-gray-600' />
        </button>
      )}

      {/* 프로젝트 폴더 컨테이너 */}
      <div className='flex justify-center gap-4 overflow-hidden'>
        {/* visibleProjects.map((project, idx) */}
        {visibleProjects.map((project, index) => (
          <Folder
            key={project.projectId || `project-${currentIndex}-${index}`}
            color='amber'
            size='xl'
            onClick={() => navigate(`/devlog-projects/${project.projectId}`)} 
            className='m-1 flex-shrink-0 cursor-pointer transform hover:scale-105 transition-all duration-200 hover:shadow-lg'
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
                <span className='text-xs font-medium text-gray-700 leading-tight line-clamp-2'>
                  {project.title}
                </span>
              </div>
            </div>
          </Folder>
        ))}
      </div>
    </div>
  );
};

export default ProjectFolders;
