// src/pages/RetroProjectEdit.tsx
import React, { useEffect, useState } from 'react';
import { SEO } from '@/components/SEO';
import WSidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { Input } from '@/components/atoms/Input';
import { Button } from '@/components/atoms/Button';
import { ErrorAlert } from '@/components/organisms/ErrorAlert';
import { IoMdMenu, IoMdArrowBack } from 'react-icons/io';
import { useNavigate, useParams } from 'react-router-dom';
import { retroProjectService } from '@/services/retroProjectService';

type RetroType = 'personal' | 'team';

const SegmentedToggle: React.FC<{
  value: RetroType;
  onChange: (v: RetroType) => void;
  disabled?: boolean;
}> = ({ value, onChange, disabled = false }) => {
  return (
    <div className='space-y-3'>
      <div className='inline-flex items-center rounded-full bg-gray-100 px-1 py-1 shadow-inner'>
        <button
          type='button'
          className={`px-5 py-2 rounded-full text-sm font-medium transition ${
            value === 'personal'
              ? 'bg-white shadow text-gray-900'
              : 'text-gray-600 hover:text-gray-800'
          } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
          onClick={() => !disabled && onChange('personal')}
          disabled={disabled}
        >
          개인
        </button>
        <button
          type='button'
          className='px-5 py-2 rounded-full text-sm font-medium text-gray-400 cursor-not-allowed'
          disabled
        >
          팀 (준비중)
        </button>
      </div>
      {!disabled && (
        <div className='flex items-center gap-2 text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2'>
          <span className='text-amber-500'>⚠️</span>
          <span>팀 회고 기능은 현재 준비 중입니다. 곧 만나보실 수 있어요!</span>
        </div>
      )}
    </div>
  );
};

export default function RetroProjectEdit() {
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId: string }>();

  // 사이드바 상태/반응형
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  useEffect(() => {
    const onResize = () => {
      const m = window.innerWidth < 1024;
      setIsMobile(m);
      if (!m) setIsSidebarOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // 폼 상태
  const [project, setProject] = useState<any>(null);
  const [type, setType] = useState<RetroType>('personal');
  const [title, setTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  // 에러 상태
  const [formErrors, setFormErrors] = useState<{
    general?: string;
    title?: string;
  }>({});

  // const isPersonal = useMemo(() => type === 'personal', [type]);

  // 프로젝트 정보 로드
  useEffect(() => {
    if (!projectId) {
      navigate('/retro-projects');
      return;
    }

    const loadProject = async () => {
      try {
        setLoading(true);
        const projectData = await retroProjectService.detail(Number(projectId));
        setProject(projectData);
        setTitle(projectData.title);
        setType(projectData.isTeam ? 'team' : 'personal');
      } catch (error) {
        console.error('프로젝트 정보 로드 실패:', error);
        setFormErrors({
          general: '프로젝트 정보를 불러올 수 없습니다.'
        });
      } finally {
        setLoading(false);
      }
    };

    loadProject();
  }, [projectId, navigate]);

  const validate = () => {
    const errs: typeof formErrors = {};
    if (!title.trim()) errs.title = '프로젝트 제목을 입력해 주세요.';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setFormErrors({});
    try {
      await retroProjectService.update(Number(projectId), {
        title: title.trim(),
      });

      navigate('/retro-projects', { replace: true });
    } catch (err: any) {
      setFormErrors({
        general:
          err?.response?.data?.message ??
            '알 수 없는 오류가 발생했습니다. 다시 시도해 주세요.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  if (loading) {
    return null;
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">프로젝트를 찾을 수 없습니다</h2>
          <p className="text-gray-500 mb-4">요청하신 프로젝트가 존재하지 않거나 삭제되었습니다.</p>
          <Button onClick={() => navigate('/retro-projects')} color="primary">
            목록으로 돌아가기
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className='flex min-h-screen bg-gray-50'>
      <SEO
        title={`${project.title} 프로젝트 수정 | Loggle`}
        description='회고 프로젝트 정보를 수정합니다.'
      />

      {/* 데스크톱 사이드바 */}
      {!isMobile && (
        <aside className='flex-shrink-0 w-[220px] h-screen sticky top-0'>
          <WSidebar />
        </aside>
      )}

      {/* 모바일 사이드바 */}
      {isMobile && (
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
      )}

      {/* 메인 */}
      <main className='flex-1 p-6 relative overflow-x-hidden'>
        {/* 헤더 */}
        <div className='flex items-center gap-3 mb-6'>
          <button
            type='button'
            onClick={handleCancel}
            className='p-2 rounded-lg hover:bg-gray-100'
            aria-label='뒤로가기'
          >
            <IoMdArrowBack className='w-6 h-6 text-gray-700' />
          </button>

          <div>
            <h1 className='text-2xl font-bold'>프로젝트 수정</h1>
            <p className='text-gray-500 mt-1'>{project.title} 프로젝트의 정보를 수정하세요.</p>
          </div>

          {isMobile && (
            <button
              onClick={() => setIsSidebarOpen(true)}
              className='ml-auto lg:hidden p-2 hover:bg-gray-100 rounded-lg'
              aria-label='메뉴 열기'
            >
              <IoMdMenu className='w-6 h-6 text-gray-600' />
            </button>
          )}
        </div>

        {/* 상단 에러 알림 */}
        {formErrors.general && <ErrorAlert>{formErrors.general}</ErrorAlert>}

        {/* 카드 영역 */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className='max-w-5xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-6'
        >
          {/* 유형 선택 - 수정 시에는 비활성화 */}
          <div className='mb-8'>
            <label className='block text-sm font-medium text-gray-700 mb-3'>
              프로젝트 유형
            </label>
            <SegmentedToggle value={type} onChange={setType} disabled={true} />
            <p className='text-xs text-gray-500 mt-2'>
              프로젝트 유형은 수정할 수 없습니다.
            </p>
          </div>

          {/* 제목 */}
          <div className='mb-8'>
            <Input
              id='retro-title'
              name='retroTitle'
              label='프로젝트 제목'
              placeholder='프로젝트 이름을 입력하세요'
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={formErrors.title}
              required
            />
          </div>

          {/* 하단 버튼 */}
          <div className='mt-10 flex justify-end gap-3'>
            <Button
              type='button'
              color='muted'
              onClick={handleCancel}
              size='md'
            >
              취소
            </Button>
            <Button
              type='submit'
              color='primary'
              disabled={isSubmitting || !title.trim()}
              size='md'
            >
              {isSubmitting ? '수정 중...' : '수정 완료'}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}