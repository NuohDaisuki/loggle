import { exampleProjects } from '@/data/projectData';
import { Folder } from '../atoms/Folder';
import { useState, useEffect } from 'react';
import { IoChevronBack, IoChevronForward } from 'react-icons/io5';

interface ProjectData {
  devlog_project_id: number;
  name: string;
  description: string;
  createdAt: string;
}

const ProjectFolders = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(5);
  const [projectData, setProjectData] = useState<ProjectData[]>([]);
  const [loading, setLoading] = useState(true);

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

  // 프로젝트 데이터 가져오기 (임시 데이터)
  useEffect(() => {
    // 실제로는 API 호출을 여기서 할 것
    setProjectData(exampleProjects);
    setLoading(false);
  }, []);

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
    const maxIndex = Math.max(0, projectData.length - itemsPerView);
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [itemsPerView, currentIndex, projectData.length]);

  const maxIndex = Math.max(0, projectData.length - itemsPerView);

  const nextSlide = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  const visibleProjects = projectData.slice(
    currentIndex,
    currentIndex + itemsPerView
  );

  if (loading) {
    return (
      <div className='flex justify-center items-center h-32'>
        <div className='text-gray-500'>로딩 중...</div>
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
      <div className='flex justify-center gap-3 overflow-hidden'>
        {visibleProjects.map((project, idx) => (
          <Folder
            key={project.devlog_project_id}
            color='secondary'
            size='xl'
            className='m-1 flex-shrink-0'
          >
            <div className='flex flex-col w-full h-full'>
              <span className='text-sm font-semibold mb-auto truncate max-w-[7rem] text-center'>
                {project.name}
              </span>
              <div className='flex-1 flex items-center justify-center'>
                <img src='cats/cat1.png' width={40} alt={project.name} />
              </div>
            </div>
          </Folder>
        ))}
      </div>
    </div>
  );
};

export default ProjectFolders;
