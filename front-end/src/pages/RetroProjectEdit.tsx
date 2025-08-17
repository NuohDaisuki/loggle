// src/pages/RetroProjectEdit.tsx
import React, { useEffect, useState, useRef, useMemo } from 'react';
import { SEO } from '@/components/SEO';
import WSidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { Input } from '@/components/atoms/Input';
import { Button } from '@/components/atoms/Button';
import { ErrorAlert } from '@/components/organisms/ErrorAlert';
import { IoMdMenu, IoMdArrowBack, IoMdArrowDropdown } from 'react-icons/io';
import { useNavigate, useParams } from 'react-router-dom';
import { retroProjectService } from '@/services/retroProjectService';
import { devlogSelectionService } from '@/services/devlogSelectionService';

type RetroType = 'personal' | 'team';

type DevlogProject = {
  id: number;
  title: string;
};

// 커스텀 드롭다운 컴포넌트
const CustomDropdown: React.FC<{
  options: DevlogProject[];
  value: number | '';
  onChange: (value: number | '') => void;
  placeholder: string;
  disabled?: boolean;
  error?: boolean;
}> = ({ options, value, onChange, placeholder, disabled = false, error = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(option => option.id === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative flex-1" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`w-full flex items-center justify-between px-3 py-3 text-sm bg-white border rounded-md
          ${error ? 'border-red-500' : 'border-gray-300'}
          ${disabled ? 'bg-gray-50 cursor-not-allowed' : 'hover:border-gray-400'}
          focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400`}
      >
        <span className={selectedOption ? 'text-gray-900' : 'text-gray-500'}>
          {selectedOption ? selectedOption.title : placeholder}
        </span>
        <IoMdArrowDropdown 
          className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>
      
      {isOpen && !disabled && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
          {/* 기본 옵션 (null) */}
          <button
            type="button"
            onClick={() => {
              onChange('');
              setIsOpen(false);
            }}
            className="w-full px-3 py-3 text-sm text-left hover:bg-gray-100 focus:bg-gray-100 focus:outline-none text-gray-500"
          >
            {placeholder}
          </button>
          
          {options.length === 0 ? (
            <div className="px-3 py-3 text-sm text-gray-500">
              선택할 수 있는 옵션이 없습니다.
            </div>
          ) : (
            options.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  onChange(option.id);
                  setIsOpen(false);
                }}
                className="w-full px-3 py-3 text-sm text-left hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
              >
                {option.title}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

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
  const [devlogProjectId, setDevlogProjectId] = useState<number | ''>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  // Devlog 프로젝트 목록 상태
  const [devlogList, setDevlogList] = useState<DevlogProject[]>([]);
  const [isDevlogLoading, setIsDevlogLoading] = useState(false);
  const [devlogError, setDevlogError] = useState<string | undefined>(undefined);

  // 에러 상태
  const [formErrors, setFormErrors] = useState<{
    general?: string;
    title?: string;
    devlogProjectId?: string;
  }>({});

  const isPersonal = useMemo(() => type === 'personal', [type]);

  // Devlog 프로젝트 목록 로드
  const loadDevlogProjects = async () => {
    setIsDevlogLoading(true);
    setDevlogError(undefined);
    try {
      const res = await devlogSelectionService.getProjects();
      const list = res.data;
      setDevlogList(
        list.map((p) => ({ id: p.devlogProjectId, title: p.title }))
      );

      setDevlogProjectId((prev) => {
        if (!prev) return '';
        const exists = list.some((p) => p.devlogProjectId === prev);
        return exists ? prev : '';
      });
    } catch (e: any) {
      setDevlogError(
        e?.response?.data?.message ??
          '개발일지 프로젝트 목록을 불러오지 못했습니다.'
      );
      setDevlogList([]);
      setDevlogProjectId('');
    } finally {
      setIsDevlogLoading(false);
    }
  };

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
        
        // 개인 프로젝트인 경우 devlogProjectId 설정
        if (!projectData.isTeam && projectData.devlogProjectId) {
          setDevlogProjectId(projectData.devlogProjectId);
        }
        
        // 개인 프로젝트인 경우 개발일지 프로젝트 목록 로드
        if (!projectData.isTeam) {
          await loadDevlogProjects();
        }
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
    if (isPersonal) {
      if (!devlogProjectId) {
        errs.devlogProjectId = '개발일지 프로젝트를 선택해 주세요.';
      }
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setFormErrors({});
    try {
      if (isPersonal) {
        // 개인 프로젝트 수정 - devlogProjectId 포함
        await retroProjectService.updatePersonal(Number(projectId), {
          title: title.trim(),
          devlogProjectId: devlogProjectId as number,
        });
      } else {
        // 팀 프로젝트 수정
        await retroProjectService.update(Number(projectId), {
          title: title.trim(),
        });
      }

      // 수정 완료 후 적절한 페이지로 이동
      // 레트로 목록에서 왔다면 해당 프로젝트의 레트로 목록으로, 아니면 프로젝트 목록으로
      const fromRetroList = window.location.search.includes('from=retroList');
      if (fromRetroList) {
        // 레트로 목록에서 왔다면 해당 프로젝트의 레트로 목록으로 이동
        navigate(`/retro-projects/${projectId}/retros`, { replace: true });
      } else {
        // 프로젝트 목록에서 왔다면 프로젝트 목록으로 이동
        navigate('/retro-projects', { replace: true });
      }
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
        {devlogError && <ErrorAlert>{devlogError}</ErrorAlert>}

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

          {/* 개인 선택 시: Devlog 프로젝트 선택 */}
          {isPersonal && (
            <div className='mb-8'>
              <label
                htmlFor='devlog-project'
                className='block text-sm sm:text-base font-medium text-gray-700 mb-2'
              >
                개발일지 프로젝트 선택
              </label>

              <div className='flex flex-col sm:flex-row gap-3'>
                <CustomDropdown
                  options={devlogList}
                  value={devlogProjectId}
                  onChange={setDevlogProjectId}
                  placeholder={isDevlogLoading ? '불러오는 중...' : '프로젝트를 선택하세요'}
                  disabled={isDevlogLoading}
                  error={!!formErrors.devlogProjectId}
                />
              </div>

              {formErrors.devlogProjectId && (
                <p className='mt-2 text-sm text-red-600'>
                  {formErrors.devlogProjectId}
                </p>
              )}

              {!isDevlogLoading && devlogList.length === 0 && !devlogError && (
                <p className='mt-2 text-sm text-gray-500'>
                  등록된 개발일지 프로젝트가 없습니다.
                </p>
              )}
            </div>
          )}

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