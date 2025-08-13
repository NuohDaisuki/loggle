import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoArrowBack } from 'react-icons/io5';
import { retroProjectService } from '@/services/retroProjectService';
import type { RetroProjectDetail } from '@/types/retroProject';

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
  const [devlogProjectId, setDevlogProjectId] = useState<number | undefined>();

  useEffect(() => {
    if (!projectId) {
      setError('프로젝트 ID가 없습니다.');
      return;
    }

    loadProject();
  }, [projectId]);

  const loadProject = async () => {
    try {
      setLoading(true);
      const projectData = await retroProjectService.detail(parseInt(projectId!));
      setProject(projectData);
      setTitle(projectData.title);
      setDescription(projectData.description || '');
    } catch (error) {
      console.error('프로젝트 로드 실패:', error);
      setError('프로젝트 정보를 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !project) return;

    try {
      setSaving(true);
      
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
            devlogProjectId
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
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="프로젝트 제목을 입력하세요"
                  required
                  disabled={saving}
                />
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
                <div>
                  <label htmlFor="devlogProjectId" className="block text-sm font-medium text-gray-700 mb-2">
                    개발일지 프로젝트 ID (선택사항)
                  </label>
                  <Input
                    id="devlogProjectId"
                    type="number"
                    value={devlogProjectId || ''}
                    onChange={(e) => setDevlogProjectId(e.target.value ? parseInt(e.target.value) : undefined)}
                    placeholder="개발일지 프로젝트 ID를 입력하세요"
                    disabled={saving}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    개인 프로젝트에서 연결할 개발일지 프로젝트의 ID를 입력하세요.
                  </p>
                </div>
              )}

              {/* 프로젝트 정보 표시 */}
              <div className='bg-gray-50 rounded-lg p-4'>
                <h3 className='text-sm font-medium text-gray-700 mb-2'>프로젝트 정보</h3>
                <div className='space-y-1 text-sm text-gray-600'>
                  <p>타입: {project.isTeam ? '팀 프로젝트' : '개인 프로젝트'}</p>
                  <p>생성일: {new Date(project.createdAt).toLocaleDateString('ko-KR')}</p>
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
