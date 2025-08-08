import { useState, useMemo, useEffect } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '../components/SEO';
import { IoMdMenu } from 'react-icons/io';
import ProjectTable from '@/components/organisms/ProjectTable';
import { SmallSearchInput } from '@/components/atoms/Input'; // 작은 검색 인풋
import { Button } from '@/components/atoms/Button';
import ConfirmModal from '@/components/organisms/ConfirmModal';
import { projectService } from '@/services/projectService';
import type { ProjectItem } from '@/types/project';

const Projects = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // ✅ 프로젝트 데이터
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ✅ 검색 상태
  const [searchTerm, setSearchTerm] = useState('');

  // ✅ 정렬 상태
  const [sortOrder, setSortOrder] = useState<'latest' | 'oldest'>('latest');

  // 프로젝트 목록 API 호출
  useEffect(() => {
    setIsLoading(true);
    setError(null);

    projectService.getProjects(
      (data) => {
        console.log('프로젝트 목록 로드 성공:', data);
        const convertedData: ProjectItem[] = data.map((item) => ({
          projectId: item.projectId,
          title: item.title,
          description: item.description,
          createdAt: item.createdAt,
          updatedAt: item.createdAt,
          repositoryUrl: '', // API에서 제공하지 않는 필드
        }));
        setProjects(convertedData);
        setIsLoading(false);
      },
      (error) => {
        console.error('프로젝트 목록 로드 실패:', error);
        setError('프로젝트 목록을 불러오는데 실패했습니다.');
        setIsLoading(false);
      }
    );
  }, []);

  // ✅ 검색 + 정렬 필터 적용
  const filteredProjects = useMemo(() => {
    let result = projects;

    // 검색 필터
    if (searchTerm.trim()) {
      result = result.filter((project) =>
        project.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 정렬
    result = [...result].sort((a, b) => {
      const dateA = new Date(a.createdAt ?? 0).getTime();
      const dateB = new Date(b.createdAt ?? 0).getTime();
      return sortOrder === 'latest' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [projects, searchTerm, sortOrder]);

  // ✅ 페이지네이션
  const [page, setPage] = useState(1);
  const projectsPerPage = 10; // 한 페이지 10개
  const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);

  const pagedProjects = useMemo(() => {
    const startIdx = (page - 1) * projectsPerPage;
    return filteredProjects.slice(startIdx, startIdx + projectsPerPage);
  }, [filteredProjects, page]);

  // 프로젝트 생성 모달 상태 추가
  const [showCreateModal, setShowCreateModal] = useState(false);

  //프로젝트 생성 핸들러
  const handleCreateProject = () => {
    // console.log('프로젝트 생성 로직 구현 예정');
    if (typeof window !== 'undefined') {
      window.location.href = '/generate-project';
    }
  };

  return (
    <>
      <SEO
        title='개발일지 프로젝트 | Loggle'
        description='로글의 전체 프로젝트 페이지입니다.'
      />
      <div className='w-full h-screen flex bg-gradient-to-br from-gray-50 to-gray-100'>
        {/* 데스크톱 Sidebar */}
        <div className='hidden lg:block w-[14.875rem] flex-shrink-0'>
          <Sidebar />
        </div>

        {/* 모바일 Sidebar */}
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* 메인 컨텐츠 영역 */}
        <div className='flex-1 flex flex-col min-w-0'>
          {/* 헤더 */}
          <div className='sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200/50 px-4 lg:px-8 py-4'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className='lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200'
                >
                  <IoMdMenu className='w-6 h-6 text-gray-600' />
                </button>
                <h1 className='text-xl font-semibold text-gray-800 hidden sm:block'>
                  개발일지 프로젝트
                </h1>
              </div>
            </div>
          </div>

          {/* 메인 콘텐츠 */}
          <div className='flex-1 overflow-y-auto px-4 lg:px-8 py-6 space-y-6'>
            <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
              {/* 타이틀 + 검색창 */}
              <div className='flex items-center justify-between mb-4'>
                <h2 className='text-lg font-medium text-gray-800 flex items-center gap-2'>
                  <div className='w-1 h-6 bg-stone-600 rounded-full'></div>
                  프로젝트 목록
                </h2>
                <div className='flex items-center gap-2'>
                  {/* ✅ 정렬 토글 */}
                  <div className='flex rounded-full bg-gray-100 p-1 text-sm font-medium'>
                    <button
                      onClick={() => {
                        setSortOrder('latest');
                        setPage(1);
                      }}
                      className={`px-3 py-1 rounded-full transition-colors duration-200 ${
                        sortOrder === 'latest'
                          ? 'bg-primary text-white shadow'
                          : 'text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      최신순
                    </button>
                    <button
                      onClick={() => {
                        setSortOrder('oldest');
                        setPage(1);
                      }}
                      className={`px-3 py-1 rounded-full transition-colors duration-200 ${
                        sortOrder === 'oldest'
                          ? 'bg-primary text-white shadow'
                          : 'text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      오래된 순
                    </button>
                  </div>

                  {/* ✅ 검색창 */}
                  <div className='w-48'>
                    <SmallSearchInput
                      id='project-search'
                      name='project-search'
                      placeholder='프로젝트 검색'
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setPage(1);
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* ✅ 프로젝트 테이블 */}
              {isLoading ? (
                <div className='flex justify-center items-center h-32'>
                  <div className='text-gray-500'>프로젝트 목록을 불러오는 중...</div>
                </div>
              ) : error ? (
                <div className='flex justify-center items-center h-32'>
                  <div className='text-red-500'>{error}</div>
                </div>
              ) : (
                <ProjectTable projects={pagedProjects} />
              )}

              {/* ✅ 페이지네이션 + 생성 버튼 */}
              <div className='pt-4 border-t border-gray-100 space-y-4'>
                {/* 페이지네이션 */}
                {totalPages > 1 && (
                  <div className='flex justify-center items-center gap-2'>
                    <button
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                      className='px-3 py-2 text-sm font-medium text-gray-500 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200'
                    >
                      이전
                    </button>

                    <div className='flex items-center gap-1'>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (num) => (
                          <button
                            key={num}
                            onClick={() => setPage(num)}
                            className={`w-8 h-8 text-sm font-medium rounded-lg transition-all duration-200 ${
                              num === page
                                ? 'bg-primary text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-100'
                            }`}
                          >
                            {num}
                          </button>
                        )
                      )}
                    </div>

                    <button
                      onClick={() => setPage(Math.min(totalPages, page + 1))}
                      disabled={page === totalPages}
                      className='px-3 py-2 text-sm font-medium text-gray-500 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200'
                    >
                      다음
                    </button>
                  </div>
                )}

                {/* 프로젝트 생성 버튼 */}
                <div className='flex justify-center sm:justify-end'>
                  <Button
                    size='sm'
                    width='fit'
                    color='primary'
                    onClick={() => setShowCreateModal(true)}
                    className='flex items-center gap-2'
                  >
                    <span>+</span>
                    프로젝트 생성하기
                  </Button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
      <ConfirmModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onConfirm={handleCreateProject}
        title='프로젝트 생성'
        message='새로운 프로젝트를 생성하시겠습니까?'
        confirmText='생성하기'
        cancelText='취소'
        confirmColor='primary'
      />
    </>
  );
};

export default Projects;
