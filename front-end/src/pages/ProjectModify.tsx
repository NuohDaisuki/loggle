import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Input } from '@/components/atoms/Input';
import { Button } from '@/components/atoms/Button';
import { RepositoryInputList } from '@/components/organisms/RepositoryInputList';
import { ErrorAlert } from '@/components/organisms/ErrorAlert';
import MSidebar from '@/components/organisms/MSidebar'; // 모바일 사이드바
import WSidebar from '@/components/organisms/WSidebar'; // 데스크탑 사이드바
import { IoMdMenu } from 'react-icons/io';
import { toast } from 'react-toastify';
import { projectService } from '@/services/projectService';
import type { ProjectDetailItem, ProjectPostPutRequest } from '@/types/project';
import type { ApiErrorResponse } from '@/types/apiErrorResponse';

export const ProjectModify: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const projectId = useMemo(() => {
    if (!id) return NaN;
    return parseInt(id, 10);
  }, [id]);

  // 사이드바 모바일 열림 상태
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 화면 너비 감지 (반응형 처리)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  // 로딩 상태
  const [isLoading, setIsLoading] = useState(true);

  // 폼 상태
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [repositories, setRepositories] = useState<
    { url: string; type: 'github' | 'gitlab' }[]
  >([{ url: '', type: 'github' }]);

  // 에러 상태
  const [formErrors, setFormErrors] = useState<{
    name?: string;
    repositories?: string;
    general?: string;
  }>({});

  // 제출 로딩 상태
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 프로젝트 정보 로드
  useEffect(() => {
    if (!projectId) {
      setFormErrors({ general: '프로젝트 ID가 없습니다.' });
      setIsLoading(false);
      return;
    }

    const loadProjectData = () => {
      projectService.getProjectDetail(
        projectId,
        (data: ProjectDetailItem) => {
          setProjectName(data.title);
          setProjectDescription(data.description);
          setRepositories(data.repositories.map((repo) => ({
            url: repo.url,
            type: repo.type === 'GITHUB' ? 'github' : 'gitlab',
          })));
          setIsLoading(false);
        },
        (error: ApiErrorResponse) => {
          setFormErrors({
            general: error.message || '프로젝트 정보를 불러오는데 실패했습니다.',
          });
          setIsLoading(false);
        }
      );
    };

    loadProjectData();
  }, [projectId]);

  // 유효성 검사
  const validate = () => {
    const errors: typeof formErrors = {};
    if (!projectName.trim()) errors.name = '프로젝트명을 입력해 주세요';
    if (
      repositories.length === 0 ||
      repositories.some((repo) => !repo.url.trim())
    )
      errors.repositories = '레포지토리 주소를 올바르게 입력해 주세요.';

    const urlRegex = /^https?:\/\/.+/;
    const invalidRepo = repositories.find((repo) => !urlRegex.test(repo.url));
    if (invalidRepo)
      errors.repositories = '레포지토리 주소는 http/https URL이어야 합니다.';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // 제출 핸들러
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !projectId) return;

    setIsSubmitting(true);
    setFormErrors({});

    try {
      const updateData: ProjectPostPutRequest = {
        title: projectName,
        description: projectDescription,
        repositories: repositories.map((repo) => ({
          url: repo.url,
          type: repo.type === 'github' ? 'GITHUB' : 'GITLAB',
        })),
      };

      projectService.putProjects(
        projectId,
        updateData,
        () => {
          toast.success('프로젝트가 수정되었습니다.');
          window.location.href = `/projects/${projectId}`;
        },
        (error: ApiErrorResponse) => {
          setFormErrors({
            general: error.message || '프로젝트 수정에 실패했습니다.',
          });
        }
      );
    } catch (error: any) {
      setFormErrors({
        general:
          error?.response?.data?.message ??
          '알 수 없는 오류가 발생했습니다. 다시 시도해주세요.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // RepositoryInputList 상태 변경 핸들러
  const handleRepositoriesChange = (
    updatedRepos: { url: string; type: 'github' | 'gitlab' }[]
  ) => {
    setRepositories(updatedRepos);
  };

  if (isLoading) {
    return (
      <div className='flex min-h-screen bg-gray-50'>
        <div className='flex-1 flex items-center justify-center'>
          <div className='text-center'>
            <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4'></div>
            <p className='text-gray-600'>프로젝트 정보를 불러오는 중...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='flex min-h-screen bg-gray-50'>
      {/* 데스크탑 사이드바 */}
      {!isMobile && (
        <aside className='flex-shrink-0 w-[220px] h-screen sticky top-0'>
          <WSidebar />
        </aside>
      )}

      {/* 모바일 사이드바 (오버레이) */}
      {isMobile && (
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
      )}

      {/* 메인 콘텐츠 영역 */}
      <main className='flex-1 p-6 relative overflow-x-hidden'>
        <h1 className='text-2xl font-bold mb-6'>프로젝트 수정</h1>

        {/* 모바일 메뉴 열기 버튼 */}
        {isMobile && (
          <Button
            variant="icon"
            onClick={() => setIsSidebarOpen(true)}
            className='lg:hidden mb-2'
          >
            <IoMdMenu className='w-6 h-6' />
          </Button>
        )}

        {/* 상단 에러 알림 */}
        {formErrors.general && (
          <ErrorAlert>
            {formErrors.general}
            <button
              type='button'
              onClick={() => navigate('/projects')}
              className='ml-2 underline text-primary'
            >
              프로젝트 목록으로
            </button>
          </ErrorAlert>
        )}

        <form
          className='max-w-6xl mx-auto flex flex-col gap-8'
          onSubmit={handleSubmit}
          noValidate
        >
          <Input
            id='project-name'
            name='projectName'
            label='프로젝트 제목'
            placeholder='프로젝트 이름을 입력하세요'
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            error={formErrors.name}
            required
          />

          <Input
            id='project-description'
            name='projectDescription'
            type='textarea'
            label='프로젝트 설명'
            placeholder='프로젝트에 대한 설명을 입력하세요'
            value={projectDescription}
            onChange={(e) => setProjectDescription(e.target.value)}
            rows={5}
          />

          <RepositoryInputList
            repositories={repositories}
            onChange={handleRepositoriesChange}
            error={formErrors.repositories}
          />

          <div className='flex justify-between mt-6'>
            <Button
              type='button'
              color='primary'
              onClick={() => navigate(-1)}
              size='md'
              className='mr-4'
            >
              뒤로가기
            </Button>

            <Button
              type='submit'
              color='primary'
              disabled={isSubmitting}
              size='md'
            >
              {isSubmitting ? '수정 중...' : '프로젝트 수정 완료'}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default ProjectModify;