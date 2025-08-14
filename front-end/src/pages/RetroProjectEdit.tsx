import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu, IoMdArrowDropdown } from 'react-icons/io';
import { IoArrowBack } from 'react-icons/io5';
import { retroProjectService } from '@/services/retroProjectService';
import { devlogSelectionService } from '@/services/devlogSelectionService';
import type { RetroProjectDetail } from '@/types/retroProject';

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

const RetroProjectEdit: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [project, setProject] = useState<RetroProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [devlogProjectId, setDevlogProjectId] = useState<number | ''>('');
  
  // Devlog 프로젝트 목록 상태
  const [devlogList, setDevlogList] = useState<DevlogProject[]>([]);
  const [isDevlogLoading, setIsDevlogLoading] = useState(false);
  const [devlogError, setDevlogError] = useState<string | undefined>(undefined);
  
  // 폼 에러 상태
  const [formErrors, setFormErrors] = useState<{
    title?: string;
    devlogProjectId?: string;
  }>({});

  useEffect(() => {
    if (!projectId) {
      setError('프로젝트 ID가 없습니다.');
      return;
    }

    loadProject();
  }, [projectId]);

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
    } finally {
      setIsDevlogLoading(false);
    }
  };

  const loadProject = async () => {
    try {
      setLoading(true);
      const projectData = await retroProjectService.detail(parseInt(projectId!));
      setProject(projectData);
      setTitle(projectData.title);
      setDescription(projectData.description || '');
      
      // 개인 프로젝트인 경우 개발일지 프로젝트 목록 로드
      if (!projectData.isTeam) {
        await loadDevlogProjects();
        // 기존 devlogProjectId 설정
        if (projectData.devlogProjectId) {
          setDevlogProjectId(projectData.devlogProjectId);
        } else {
          setDevlogProjectId('');
        }
      }
    } catch (error) {
      console.error('프로젝트 로드 실패:', error);
      setError('프로젝트 정보를 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 폼 유효성 검사
    const errors: { title?: string; devlogProjectId?: string } = {};
    
    if (!title.trim()) {
      errors.title = '프로젝트 제목을 입력해주세요.';
    }
    
    // 개인 프로젝트인 경우 개발일지 프로젝트 선택 필수
    if (!project?.isTeam && !devlogProjectId) {
      errors.devlogProjectId = '개발일지 프로젝트를 선택해주세요.';
    }
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    if (!project) return;

    try {
      setSaving(true);
      setFormErrors({}); // 에러 초기화
      
      if (project.isTeam) {
        // 팀 프로젝트 수정
        await retroProjectService.update(project.retroProjectId, { 
          title: title.trim(),
          description: description.trim() || undefined
        });
      } else {
        // 개인 프로젝트 수정
        if (devlogProjectId) {
          await retroProjectService.updatePersonal(project.retroProjectId, {
            title: title.trim(),
            devlogProjectId: devlogProjectId as number
          });
        } else {
          await retroProjectService.update(project.retroProjectId, { 
            title: title.trim(),
            description: description.trim() || undefined
          });
        }
      }
      
      // 성공 시 이전 페이지에 따라 적절한 경로로 이동
      if (location.state?.from === 'folderList') {
        navigate(`/retro-projects/${projectId}/folders`);
      } else {
        navigate('/retro-projects');
      }
    } catch (error) {
      console.error('프로젝트 수정 실패:', error);
      setError('프로젝트 수정에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    // 이전 페이지가 폴더 리스트인지 확인
    if (location.state?.from === 'folderList') {
      navigate(`/retro-projects/${projectId}/folders`);
    } else {
      navigate('/retro-projects');
    }
  };

  if (loading) {
    return <LoadingScreen type="initial" />;
  }

  if (error || !project) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error || '프로젝트를 찾을 수 없습니다.'}</p>
          <Button onClick={() => navigate('/retro-projects')}>
            목록으로 돌아가기
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEO
        title={`${project.title} 수정 | Loggle`}
        description={`${project.title} 회고 프로젝트를 수정하세요.`}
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
            <div className='flex items-center gap-4'>
              <button
                onClick={handleCancel}
                className='p-2 hover:bg-transparent rounded-lg transition-colors'
              >
                <IoArrowBack className='w-5 h-5 text-base-muted' />
              </button>
              <div>
                <h1 className='text-2xl font-bold text-base-foreground'>
                  프로젝트 수정
                </h1>
                <p className='text-base-muted mt-1'>
                  {project.title} 프로젝트의 정보를 수정하세요.
                </p>
              </div>
            </div>
          </div>

          {/* 수정 폼 */}
          <div className='bg-base-white rounded-xl p-6 shadow-sm'>
            <form onSubmit={handleSubmit} className='space-y-6'>
                             <div>
                 <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                   프로젝트 제목 *
                 </label>
                 <Input
                   id="title"
                   name="title"
                   label="프로젝트 제목"
                   type="text"
                   value={title}
                   onChange={(e) => setTitle(e.target.value)}
                   placeholder="프로젝트 제목을 입력하세요"
                   required
                   disabled={saving}
                 />
                 {formErrors.title && (
                   <p className="text-sm text-red-600 mt-1">{formErrors.title}</p>
                 )}
               </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  설명 (선택사항)
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="프로젝트에 대한 설명을 입력하세요"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                  rows={4}
                  disabled={saving}
                />
              </div>

              {/* 개인 프로젝트인 경우 개발일지 프로젝트 선택 */}
              {!project.isTeam && (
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
                       error={!!devlogError || !!formErrors.devlogProjectId}
                     />

                     <Button
                       type='button'
                       onClick={loadDevlogProjects}
                       disabled={isDevlogLoading}
                       className='px-4 py-3 whitespace-nowrap flex items-center justify-center'
                     >
                       새로고침
                     </Button>
                   </div>

                   {devlogError && (
                     <p className='text-sm text-red-600 mt-1'>{devlogError}</p>
                   )}
                   
                   {formErrors.devlogProjectId && (
                     <p className='text-sm text-red-600 mt-1'>{formErrors.devlogProjectId}</p>
                   )}
                </div>
              )}

               {/* 프로젝트 정보 표시 */}
               <div className='bg-gray-50 rounded-lg p-4'>
                 <h3 className='text-sm font-medium text-gray-700 mb-2'>프로젝트 정보</h3>
                 <div className='space-y-1 text-sm text-gray-600'>
                   <p>타입: {project.isTeam ? '팀 프로젝트' : '개인 프로젝트'}</p>
                   <p>생성일: {new Date(project.createdAt).toLocaleDateString('ko-KR')}</p>
                   {!project.isTeam && project.devlogProjectId && (
                     <p>연결된 개발일지: {devlogList.find(p => p.id === project.devlogProjectId)?.title || '알 수 없음'}</p>
                   )}
                 </div>
               </div>

              {/* 에러 메시지 */}
              {error && (
                <div className='bg-red-50 border border-red-200 rounded-lg p-4'>
                  <p className='text-red-600 text-sm'>{error}</p>
                </div>
              )}

              {/* 버튼 영역 */}
              <div className='flex justify-end gap-3 pt-4'>
                <Button
                  type="button"
                  size="md"
                  color="muted"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  취소
                </Button>
                <Button
                  type="submit"
                  size="md"
                  color="primary"
                  disabled={saving || !title.trim()}
                >
                  {saving ? '수정 중...' : '수정 완료'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default RetroProjectEdit;
