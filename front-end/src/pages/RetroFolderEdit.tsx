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
import { retroFolderService } from '@/services/retroFolderService';
import { retroProjectService } from '@/services/retroProjectService';
import type { RetroFolder } from '@/types/retro';
import type { RetroProjectDetail } from '@/types/retroProject';

const RetroFolderEdit: React.FC = () => {
  const { projectId, folderId } = useParams<{ projectId: string; folderId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [folder, setFolder] = useState<RetroFolder | null>(null);
  const [project, setProject] = useState<RetroProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [template, setTemplate] = useState<string>('');

  useEffect(() => {
    console.log('RetroFolderEdit 컴포넌트 마운트됨');
    console.log('projectId:', projectId);
    console.log('folderId:', folderId);
    console.log('location.state:', location.state);
    
    if (!projectId || !folderId) {
      console.error('프로젝트 ID 또는 폴더 ID가 없습니다.');
      setError('프로젝트 ID 또는 폴더 ID가 없습니다.');
      return;
    }

    loadData();
  }, [projectId, folderId]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      console.log('데이터 로드 시작 - projectId:', projectId, 'folderId:', folderId);
      
      // 프로젝트 정보와 폴더 정보를 병렬로 로드
      const [projectData, folderData] = await Promise.all([
        retroProjectService.detail(parseInt(projectId!)),
        retroFolderService.detail(parseInt(folderId!))
      ]);
      
      console.log('로드된 프로젝트 데이터:', projectData);
      console.log('로드된 폴더 데이터:', folderData);
      
      setProject(projectData);
      setFolder(folderData);
      setTitle(folderData.title);
      setDescription(folderData.description || '');
      
      // 템플릿 값을 소문자로 변환하여 드롭다운 옵션과 매칭
      const templateValue = folderData.template ? folderData.template.toLowerCase() : '';
      setTemplate(templateValue);
    } catch (error) {
      console.error('데이터 로드 실패:', error);
      setError('폴더 정보를 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !folder) return;

    try {
      setSaving(true);
      
      console.log('폴더 객체:', folder);
      console.log('URL의 folderId:', folderId);
      
      if (!folderId) {
        throw new Error('폴더 ID를 찾을 수 없습니다.');
      }
      
      const data: { title: string; description?: string; template?: string } = { 
        title: title.trim() 
      };
      
      if (description.trim()) {
        data.description = description.trim();
      }
      
      // 템플릿은 수정할 수 없지만 백엔드에서 필수 필드로 요구하므로 기존 값 전송
      if (template) {
        data.template = template;
      }

      await retroFolderService.update(parseInt(folderId), data);
      
      // 어디서 왔는지에 따라 적절한 페이지로 이동
      const from = location.state?.from;
      if (from === 'retroList') {
        // 회고 리스트에서 왔다면 회고 리스트로 돌아가기
        navigate(`/retro-projects/${projectId}/folders/${folderId}/retros`);
      } else {
        // 폴더 목록에서 왔다면 폴더 목록으로 돌아가기
        navigate(`/retro-projects/${projectId}/folders`);
      }
    } catch (error) {
      console.error('폴더 수정 실패:', error);
      setError('폴더 수정에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    // 어디서 왔는지에 따라 적절한 페이지로 이동
    const from = location.state?.from;
    if (from === 'retroList') {
      // 회고 리스트에서 왔다면 회고 리스트로 돌아가기
      navigate(`/retro-projects/${projectId}/folders/${folderId}/retros`);
    } else {
      // 폴더 목록에서 왔다면 폴더 목록으로 돌아가기
      navigate(`/retro-projects/${projectId}/folders`);
    }
  };

  if (loading) {
    return <LoadingScreen type="initial" />;
  }

  if (error || !folder || !project) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error || '폴더를 찾을 수 없습니다.'}</p>
          <Button onClick={handleCancel}>
            목록으로 돌아가기
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEO
        title={`${folder.title} 수정 | Loggle`}
        description={`${folder.title} 회고 폴더를 수정하세요.`}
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
            <div className='flex items-center gap-4 '>
              <button
                onClick={handleCancel}
                className='p-2 hover:bg-transparent rounded-lg transition-colors'
              >
                <IoArrowBack className='w-5 h-5 text-base-muted' />
              </button>
              <div>
                <h1 className='text-2xl font-bold text-base-foreground'>
                  폴더 수정
                </h1>
                <p className='text-base-muted mt-1'>
                  {folder.title} 폴더의 정보를 수정하세요.
                </p>
              </div>
            </div>
          </div>

          {/* 수정 폼 */}
          <div className='bg-base-white rounded-xl p-6 shadow-sm'>
            <form onSubmit={handleSubmit} className='space-y-6'>
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  폴더 제목 *
                </label>
                <Input
                  id="title"
                  name="title"
                  label="폴더 제목"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="폴더 제목을 입력하세요"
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
                  placeholder="폴더에 대한 설명을 입력하세요"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                  rows={4}
                  disabled={saving}
                />
              </div>

               <div>
                 <label htmlFor="template" className="block text-sm font-medium text-gray-700 mb-2">
                   템플릿 (수정 불가)
                 </label>
                 <div className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600">
                   {template === 'kpt' && 'KPT (Keep, Problem, Try)'}
                   {template === 'til' && 'TIL (Today I Learned)'}
                   {template === 'css' && 'CSS (Continue, Stop, Start)'}
                   {template === 'none' && '자유형식'}
                   {!template && '템플릿 없음'}
                 </div>
                  <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-700">
                      <strong>📝 안내:</strong> 폴더 생성 후에는 템플릿을 수정할 수 없습니다. 
                      기존 회고의 일관성을 유지하기 위해 템플릿 변경이 제한됩니다.
                    </p>
                  </div>
               </div>

                {/* 폴더 정보 표시 */}
                <div className='bg-gray-50 rounded-lg p-4'>
                  <h3 className='text-sm font-medium text-gray-700 mb-2'>폴더 정보</h3>
                  <div className='space-y-2 text-sm text-gray-600'>
                    <div className='flex justify-between'>
                      <span className='font-medium'>프로젝트:</span>
                      <span>{project.title}</span>
                    </div>
                    {folder.createdAt && (
                      <div className='flex justify-between'>
                        <span className='font-medium'>생성일:</span>
                        <span>{new Date(folder.createdAt).toLocaleDateString('ko-KR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}</span>
                      </div>
                    )}
                    {folder.template && (
                      <div className='flex justify-between'>
                        <span className='font-medium'>현재 템플릿:</span>
                        <span >
                          {folder.template === 'KPT' && 'KPT (Keep, Problem, Try)'}
                          {folder.template === 'TIL' && 'TIL (Today I Learned)'}
                          {folder.template === 'CSS' && 'CSS (Continue, Stop, Start)'}
                          {folder.template === 'NONE' && '자유형식'}
                          {folder.template === 'kpt' && 'KPT (Keep, Problem, Try)'}
                          {folder.template === 'til' && 'TIL (Today I Learned)'}
                          {folder.template === 'css' && 'CSS (Continue, Stop, Start)'}
                          {folder.template === 'none' && '자유형식'}
                        </span>
                      </div>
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

export default RetroFolderEdit;
