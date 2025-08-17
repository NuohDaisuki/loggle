import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoArrowBack, IoSettings } from 'react-icons/io5';
import { IoTimeOutline } from 'react-icons/io5';
import { NetworkStatus } from '@/components/retro/common/NetworkStatus';
import type { AIRetroContent } from '@/types/retro';
import { toast } from 'react-toastify';
import { retroService } from '@/services/retroService';
import { retroProjectService } from '@/services/retroProjectService';
import { retroFolderService, type RetroFolder } from '@/services/retroFolderService';
import type { RetroDetailResponse } from '@/services/retroService';
import { useRetroPermission } from '@/hooks/useRetroPermission';

interface RetroDetail extends RetroDetailResponse {
  template?: string;
  content?: AIRetroContent;
}

const RetroEdit: React.FC = () => {
  const { projectId, folderId, retroId } = useParams<{ 
    projectId: string; 
    folderId?: string; 
    retroId: string 
  }>();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 상태 관리
  const [retroDetail, setRetroDetail] = useState<RetroDetail | null>(null);
  const [projectInfo, setProjectInfo] = useState<any>(null);
  const [, setFolderInfo] = useState<RetroFolder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
  });
  
  const [retroContent, setRetroContent] = useState<AIRetroContent | null>(null);



  // 권한 체크 훅 사용
  const { } = useRetroPermission({
    retroProjectId: parseInt(projectId || '0'),
    requiredPermissions: { canRead: true },
    redirectTo: '/retro-projects',
  });

  // 데이터 로드
  useEffect(() => {
    if (!projectId || !retroId) {
      toast.error('프로젝트 ID 또는 회고 ID가 없습니다');
      navigate('/retro-projects');
      return;
    }

    loadAllData();
  }, [projectId, folderId, retroId]);

  const loadAllData = async () => {
    try {
      setIsLoading(true);
      await fetchProjectInfo();
      await fetchRetroDetail();
      if (folderId) {
        await fetchFolderInfo();
      }
    } catch (error) {
      console.error('데이터 로드 실패:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 프로젝트 정보 가져오기
  const fetchProjectInfo = async () => {
    try {
      const projectData = await retroProjectService.detail(Number(projectId));
      setProjectInfo(projectData);
    } catch (error) {
      console.error('프로젝트 정보 조회 실패:', error);
      toast.error('프로젝트 정보를 불러올 수 없습니다');
    }
  };

  // 폴더 정보 가져오기
  const fetchFolderInfo = async () => {
    if (!folderId) return;
    
    try {
      const folderData = await retroFolderService.detail(Number(folderId));
      setFolderInfo(folderData);
    } catch (error) {
      console.error('폴더 정보 조회 실패:', error);
      toast.error('폴더 정보를 불러올 수 없습니다');
    }
  };

  // 회고 상세 정보 가져오기
  const fetchRetroDetail = async () => {
    if (!retroId) return;

    try {
      const data = await retroService.detail(Number(retroId));
      setRetroDetail(data);
      
      // 기존 데이터로 폼 초기화
      setFormData({
        title: data.title || '',
        description: data.description || '',
      });
      
      // 회고 내용 초기화
      if (data.content) {
        setRetroContent(data.content);
      }
    } catch (error) {
      console.error('회고 상세 조회 실패:', error);
      toast.error('회고 정보를 불러올 수 없습니다');
    }
  };

  // 날짜 포맷팅 (한국 시간 +9시간)
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const koreanTime = new Date(date.getTime() + (9 * 60 * 60 * 1000));
    return koreanTime.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // 템플릿 이름 변환
  const getTemplateName = (template?: string) => {
    switch (template?.toLowerCase()) {
      case 'kpt':
        return 'KPT (Keep, Problem, Try)';
      case 'til':
        return 'TIL (Today I Learned)';
      case 'css':
        return 'CSS (Continue, Stop, Start)';
      case 'none':
        return '자유형';
      default:
        return template || '알 수 없음';
    }
  };

  const handleContentChange = (field: string, value: string) => {
    if (!retroContent) return;
    
    setRetroContent({
      ...retroContent,
      [field]: value,
    } as AIRetroContent);
  };

  // 템플릿별 폼 렌더링
  const renderRetroForm = (content: AIRetroContent, template?: string) => {
    const baseTextareaClass = 'w-full h-32 p-4 border border-base-muted rounded-lg resize-none outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary';

    switch (template?.toLowerCase()) {
      case 'kpt':
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-lg font-semibold text-green-600 mb-3">
                Keep (유지할 것)
              </label>
              <textarea
                value={(content as any).keep || ''}
                onChange={(e) => handleContentChange('keep', e.target.value)}
                className={baseTextareaClass}
                placeholder="잘했던 점, 앞으로도 계속 유지하고 싶은 것들을 작성해주세요"
              />
            </div>
            <div>
              <label className="block text-lg font-semibold text-red-600 mb-3">
                Problem (문제점)
              </label>
              <textarea
                value={(content as any).problem || ''}
                onChange={(e) => handleContentChange('problem', e.target.value)}
                className={baseTextareaClass}
                placeholder="개선이 필요한 문제점들을 작성해주세요"
              />
            </div>
            <div>
              <label className="block text-lg font-semibold text-blue-600 mb-3">
                Try (시도할 것)
              </label>
              <textarea
                value={(content as any).try || ''}
                onChange={(e) => handleContentChange('try', e.target.value)}
                className={baseTextareaClass}
                placeholder="다음에 시도해보고 싶은 것들을 작성해주세요"
              />
            </div>
          </div>
        );

      case 'til':
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-lg font-semibold text-purple-600 mb-3">
                Today (오늘 한 일)
              </label>
              <textarea
                value={(content as any).today || ''}
                onChange={(e) => handleContentChange('today', e.target.value)}
                className={baseTextareaClass}
                placeholder="오늘 했던 일들을 작성해주세요"
              />
            </div>
            <div>
              <label className="block text-lg font-semibold text-orange-600 mb-3">
                Insight (인사이트)
              </label>
              <textarea
                value={(content as any).insight || ''}
                onChange={(e) => handleContentChange('insight', e.target.value)}
                className={baseTextareaClass}
                placeholder="얻은 인사이트나 깨달음을 작성해주세요"
              />
            </div>
            <div>
              <label className="block text-lg font-semibold text-indigo-600 mb-3">
                Learned (배운 것)
              </label>
              <textarea
                value={(content as any).learned || ''}
                onChange={(e) => handleContentChange('learned', e.target.value)}
                className={baseTextareaClass}
                placeholder="새로 배운 것들을 작성해주세요"
              />
            </div>
          </div>
        );

      case 'css':
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-lg font-semibold text-green-600 mb-3">
                Continue (계속할 것)
              </label>
              <textarea
                value={(content as any).continue || ''}
                onChange={(e) => handleContentChange('continue', e.target.value)}
                className={baseTextareaClass}
                placeholder="계속 유지할 것들을 작성해주세요"
              />
            </div>
            <div>
              <label className="block text-lg font-semibold text-red-600 mb-3">
                Stop (중단할 것)
              </label>
              <textarea
                value={(content as any).stop || ''}
                onChange={(e) => handleContentChange('stop', e.target.value)}
                className={baseTextareaClass}
                placeholder="중단할 것들을 작성해주세요"
              />
            </div>
            <div>
              <label className="block text-lg font-semibold text-blue-600 mb-3">
                Start (시작할 것)
              </label>
              <textarea
                value={(content as any).start || ''}
                onChange={(e) => handleContentChange('start', e.target.value)}
                className={baseTextareaClass}
                placeholder="새로 시작할 것들을 작성해주세요"
              />
            </div>
          </div>
        );

      case 'none':
        if ('text' in content) {
          return (
            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-3">
                자유 회고
              </label>
              <textarea
                value={(content as any).text || ''}
                onChange={(e) => handleContentChange('text', e.target.value)}
                className="w-full h-48 p-4 border border-base-muted rounded-lg resize-none outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary"
                placeholder="자유롭게 회고 내용을 작성해주세요"
              />
            </div>
          );
        } else {
          const questions = ['Q1', 'Q2', 'Q3'];
          const answers = ['A1', 'A2', 'A3'];
          
          return (
            <div className="space-y-6">
              {questions.map((qKey, index) => (
                <div key={index}>
                  <div className="mb-3">
                    <label className="block text-lg font-semibold text-gray-700 mb-2">
                      질문 {index + 1}
                    </label>
                    <input
                      type="text"
                      value={(content as any)[qKey] || ''}
                      onChange={(e) => handleContentChange(qKey, e.target.value)}
                      className="w-full p-3 border border-base-muted rounded-lg outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary"
                      placeholder={`질문 ${index + 1}을 입력하세요`}
                    />
                  </div>
                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-2">
                      답변 {index + 1}
                    </label>
                    <textarea
                      value={(content as any)[answers[index]] || ''}
                      onChange={(e) => handleContentChange(answers[index], e.target.value)}
                      className={baseTextareaClass}
                      placeholder={`질문 ${index + 1}에 대한 답변을 입력하세요`}
                    />
                  </div>
                </div>
              ))}
            </div>
          );
        }

      default:
        return (
          <div className="text-center py-8">
            <p className="text-gray-500">지원하지 않는 템플릿입니다.</p>
          </div>
        );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!retroDetail || !retroContent) {
      toast.error('회고 정보를 찾을 수 없습니다');
      return;
    }

    try {
      const payload: any = {
        content: retroContent,
      };

      // 개인 프로젝트면 제목, 설명 포함
      if (!retroDetail.isTeam) {
        payload.title = formData.title;
        payload.description = formData.description;
      }

      await retroService.update(Number(retroId), payload);
      toast.success('회고가 수정되었습니다');
      
      // 수정 완료 후 상세 페이지로 이동 (replace: true로 수정 페이지를 히스토리에서 제거)
      setTimeout(() => {
        if (folderId) {
          navigate(`/retro-projects/${projectId}/folders/${folderId}/retros/${retroId}`, { replace: true });
        } else {
          navigate(`/retro-projects/${projectId}/retros/${retroId}`, { replace: true });
        }
      }, 1000);
    } catch (error) {
      console.error('회고 수정 실패:', error);
      toast.error('회고를 수정할 수 없습니다');
    }
  };

  const handleGoBack = () => {
    if (folderId) {
      navigate(`/retro-projects/${projectId}/folders/${folderId}/retros/${retroId}`);
    } else {
      navigate(`/retro-projects/${projectId}/retros/${retroId}`);
    }
  };

  if (isLoading) {
    return null;
  }

  if (!retroDetail || !retroContent) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <h2 className='text-xl font-semibold text-gray-900 mb-2'>
            회고를 찾을 수 없습니다
          </h2>
          <p className='text-gray-600 mb-4'>
            요청하신 회고가 존재하지 않거나 접근 권한이 없습니다.
          </p>
          <Button onClick={handleGoBack} variant='outline'>
            돌아가기
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <NetworkStatus />
      <SEO title='회고 수정' description='회고 내용을 수정하세요.' />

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

        {/* 메인 콘텐츠 */}
        <div className='flex-1 min-w-0 flex flex-col'>
          {/* 모바일 메뉴 버튼과 헤더 - sticky 영역 */}
          <div className='sticky top-0 z-10 bg-base-muted-30 px-4 lg:px-8 pt-6'>
            <button
              onClick={() => setIsSidebarOpen(true)}
              className='lg:hidden mb-2 p-2 hover:bg-base-muted-30 rounded-lg'
            >
              <IoMdMenu className='w-6 h-6 text-base-muted' />
            </button>
            {/* 헤더 */}
            <div className='bg-base-white rounded-xl p-6 mb-6 shadow-sm'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-4'>
                  <button
                    onClick={handleGoBack}
                    className='p-2 rounded-lg'
                  >
                    <IoArrowBack className='w-5 h-5 text-base-muted' />
                  </button>
                  <div>
                    <h1 className='text-2xl font-bold'>회고 수정</h1>
                    <p className='text-base-muted mt-1'>
                      {projectInfo?.title}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 스크롤 가능한 콘텐츠 영역 */}
          <div className='flex-1 overflow-y-auto px-4 lg:px-8 pb-6'>
            {/* 회고 메타 정보 */}
            <div className='bg-base-white rounded-xl p-6 shadow-sm mb-6'>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <div className='flex items-center gap-2'>
                  <IoTimeOutline className='w-4 h-4 text-base-muted' />
                  <span className='text-sm text-base-muted'>작성일:</span>
                  <span className='font-medium'>{new Date(retroDetail.createdAt).toLocaleDateString('ko-KR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}</span>
                </div>
              {!retroDetail.isTeam && retroDetail.template && (
                <div className='flex items-center gap-2'>
                  <IoSettings className='w-4 h-4 text-base-muted' />
                  <span className='text-sm text-base-muted'>템플릿:</span>
                  <span className='font-medium'>{getTemplateName(retroDetail.template)}</span>
                </div>
              )}
            </div>
          </div>

            {/* 수정 폼 */}
            <div className='bg-base-white rounded-xl p-6 shadow-sm'>
              <form onSubmit={handleSubmit} className='space-y-6'>
                {/* 개인 프로젝트인 경우에만 제목, 설명 입력 */}
                {!retroDetail.isTeam && (
                  <div className='space-y-4'>
                  <div>
                    <label htmlFor='title' className='block text-sm font-medium text-gray-700 mb-2'>
                      제목
                    </label>
                    <input
                      id='title'
                      type='text'
                      placeholder='회고 제목을 입력하세요'
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className='w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary'
                      required
                    />
                  </div>
                  
                  <div>
                    <label htmlFor='description' className='block text-sm font-medium text-gray-700 mb-2'>
                      설명
                    </label>
                    <input
                      id='description'
                      type='text'
                      placeholder='회고 설명을 입력하세요'
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className='w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary'
                    />
                  </div>
                  </div>
                )}

                {/* 회고 내용 - 템플릿별 동적 렌더링 */}
                <div>
                  <h3 className='text-lg font-semibold mb-4'>회고 내용</h3>
                  {renderRetroForm(retroContent, retroDetail.template)}
                </div>

                {/* 버튼 영역 */}
                <div className='flex justify-end space-x-3 pt-4'>
                  <Button
                    type='button'
                    variant='outline'
                    onClick={handleGoBack}
                  >
                    취소
                  </Button>
                  <Button type='submit' color='primary'>
                    수정 완료
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RetroEdit;
