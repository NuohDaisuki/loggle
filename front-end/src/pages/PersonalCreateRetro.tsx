import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoArrowBack } from 'react-icons/io5';
import ConfirmModal from '@/components/organisms/ConfirmModal';
import { retroService } from '@/services/retroService';
import { devlogSelectionService, type DevlogProject, type DevlogItem } from '@/services/devlogSelectionService';
import { retroProjectService, type ProjectPermissions } from '@/services/retroProjectService';
import type { RetroProjectDetail } from '@/types/retroProject';
// 공통 컴포넌트 import
import { Toast } from '@/components/retro/common/Toast';
import { NetworkStatus } from '@/components/retro/common/NetworkStatus';
import { RetroProgress } from '@/components/retro/common/RetroProgress';
import { DevlogSelectModal } from '@/components/retro/common/DevlogSelectModal';
import { RetroContentEditor } from '@/components/retro/common/RetroContentEditor';
import type {
  RetroTemplate,
  Devlog,
  RetroTemplateOption,
  ToastState,
  ConfirmModalState,
  AIRetroContent,
} from '@/types/retro';
// 타입 정의는 types/retro에서 import
const PersonalCreateRetro: React.FC = () => {
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId: string }>();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // 기본 정보
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTemplate, setSelectedTemplate] =
    useState<RetroTemplate>('kpt');
  const [selectedDevlogIds, setSelectedDevlogIds] = useState<number[]>([]);
  const retroProjectId = parseInt(projectId || '1'); // AI 생성된 회고 내용
  const [aiRetroContent, setAiRetroContent] = useState<AIRetroContent | null>(null); // 상태 관리
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [isDevlogModalOpen, setIsDevlogModalOpen] = useState(false);
  const [devlogs, setDevlogs] = useState<DevlogItem[]>([]);
  const [devlogProjects, setDevlogProjects] = useState<DevlogProject[]>([]);
  const [selectedDevlogProjectId, setSelectedDevlogProjectId] = useState<number | null>(null);
  const [step, setStep] = useState<'setup' | 'generated' | 'editing'>('setup'); // 에러 및 토스트
  const [toast, setToast] = useState<ToastState | null>(null); // 확인 모달
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });
  const [isOnline, setIsOnline] = useState(navigator.onLine); // 템플릿 옵션
  const templates: RetroTemplateOption[] = [
    {
      value: 'kpt',
      label: 'kpt',
      description: 'Keep, Problem, Try 형식으로 회고',
    },
    {
      value: 'til',
      label: 'til',
      description: 'Today I Learned 형식으로 회고',
    },
    {
      value: 'css',
      label: 'css',
      description: 'Continue, Stop, Start 형식으로 회고',
    },
    { value: 'NONE', label: '자유형', description: '자유로운 형식으로 회고' },
  ]; // 네트워크 상태 감지
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast('success', '네트워크가 다시 연결되었습니다');
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast('warning', '네트워크 연결이 끊어졌습니다');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []); // 페이지 이탈 시 경고
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (title.trim() || description.trim() || selectedDevlogIds.length > 0) {
        e.preventDefault();
        e.returnValue = '작성 중인 내용이 있습니다. 정말 나가시겠습니까?';
        return e.returnValue;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [title, description, selectedDevlogIds]);   // 개발일지 프로젝트 목록 불러오기
  useEffect(() => {
    fetchDevlogProjects();
  }, []);

  // 개발일지 목록 불러오기
  useEffect(() => {
    if (isDevlogModalOpen && selectedDevlogProjectId) {
      fetchDevlogs(selectedDevlogProjectId);
    }
  }, [isDevlogModalOpen, selectedDevlogProjectId]);
  const showToast = (
    type: 'success' | 'error' | 'warning' | 'info',
    message: string
  ) => {
    setToast({ type, message });
  };
  const showConfirmModal = (
    title: string,
    message: string,
    onConfirm: () => void
  ) => {
    setConfirmModal({ isOpen: true, title, message, onConfirm });
  };   
  
  // 개발일지 프로젝트 목록 불러오기
  const fetchDevlogProjects = async () => {
    try {
      const response = await devlogSelectionService.getProjects();
      // 사용할 것만 매핑
      const mappedProjects = response.data.map(project => ({
        projectId: project.devlogProjectId,
        title: project.title,
      }));
      setDevlogProjects(mappedProjects);
    } catch (error) {
      showToast('error', '개발일지 프로젝트를 불러올 수 없습니다');
    }
  };

  // 특정 프로젝트의 개발일지 목록 불러오기
  const fetchDevlogs = async (projectId: number) => {
    try {
      const response = await devlogSelectionService.getDevlogsByProject(projectId);
      // 개 매핑
      const mappedDevlogs = response.data.map(devlog => ({
        id: devlog.devlogId,
        title: devlog.title,
        tags: devlog.tags,
        createdAt: devlog.createdAt,
      }));
      setDevlogs(mappedDevlogs);
      setSelectedDevlogProjectId(projectId);
    } catch (error) {
      showToast('error', '개발일지를 불러올 수 없습니다');
    }
  };   // AI 회고 초안 생성 (개인 프로젝트용)
  const generateAIRetro = async () => {
    if (!isOnline || selectedDevlogIds.length === 0) {
      showToast('warning', '개발일지를 선택해주세요');
      return;
    }
    setIsLoadingAI(true);
    try {
      const response = await retroService.generateDraft({
        retroProjectId,
        template: selectedTemplate,
        devlogIds: selectedDevlogIds,
      });
      setAiRetroContent(response.content);
      setStep('generated');
      showToast('success', 'AI 회고 초안이 생성되었습니다! 🎉');
    } catch (error) {
      showToast('error', 'AI 회고 생성에 실패했습니다');
    } finally {
      setIsLoadingAI(false);
    }
  };   // 개인 회고 저장
  const handleSaveRetro = async () => {
    if (!aiRetroContent || isSubmitting || !title.trim()) {
      showToast('warning', '회고 제목을 입력해주세요');
      return;
    }
    if (!isOnline) {
      showToast('warning', '네트워크 연결을 확인해주세요');
      return;
    }
    setIsSubmitting(true);
    try {
      const request = {
        retroProjectId,
        title,
        description,
        template: selectedTemplate,
        content: aiRetroContent,
      };
      await retroService.create(request);
      showToast('success', '회고가 저장되었습니다! 🎉');
      navigate(`/retro-projects/${projectId}/retros`);
    } catch (error) {
      showToast('error', '회고 저장에 실패했습니다');
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleCancel = () => {
    if (title.trim() || description.trim() || selectedDevlogIds.length > 0) {
      showConfirmModal(
        '작성 취소',
        '작성 중인 내용이 있습니다. 정말 나가시겠습니까?',
        () => {
          setConfirmModal((prev) => ({ ...prev, isOpen: false }));
          showToast('info', '회고 작성이 취소되었습니다');
          navigate(`/retro-projects/${projectId}/retros`);
        }
      );
    } else {
      navigate(`/retro-projects/${projectId}/retros`);
    }
  }; // 회고 내용 수정
  const handleContentChange = (field: string, value: string) => {
    setAiRetroContent((prev) => {
      if (!prev) return prev;
      return { ...prev, [field]: value } as AIRetroContent;
    });
  };
  return (
    <>
            {isLoadingAI && <LoadingScreen type='initial' />}
            <NetworkStatus />     {' '}
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
           {' '}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText='나가기'
        cancelText='계속 작성'
        confirmColor='primary'
      />
           {' '}
      <DevlogSelectModal
        isOpen={isDevlogModalOpen}
        onClose={() => setIsDevlogModalOpen(false)}
        onConfirm={(ids) => setSelectedDevlogIds(ids)}
        devlogs={devlogs}
      />
           {' '}
      <SEO
        title='개인 회고 작성 | Loggle'
        description='개인 회고를 작성하세요.'
      />
           {' '}
      <div className='w-full min-h-screen flex flex-row bg-base-muted-30'>
                {/* 데스크톱 Sidebar */}       {' '}
        <div className='hidden lg:block w-[14.875rem] shrink-0'>
                    <Sidebar />       {' '}
        </div>
                {/* 모바일 Sidebar */}       {' '}
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
                {/* 메인 컨텐츠 영역 */}       {' '}
        <div className='flex-1 min-w-0 px-4 lg:px-8 py-6 overflow-y-auto'>
                    {/* 모바일 메뉴 버튼 */}         {' '}
          <button
            onClick={() => setIsSidebarOpen(true)}
            className='lg:hidden mb-2 p-2 hover:bg-base-muted-30 rounded-lg'
          >
                        <IoMdMenu className='w-6 h-6 text-base-muted' />       
             {' '}
          </button>
                    {/* 헤더 */}         {' '}
          <div className='bg-base-white rounded-xl p-6 mb-6 shadow-sm'>
                       {' '}
            <div className='flex items-center justify-between'>
                           {' '}
              <div className='flex items-center gap-4'>
                               {' '}
                <button
                  onClick={handleCancel}
                  className='p-2 hover:bg-transparent rounded-lg transition-colors'
                >
                                   {' '}
                  <IoArrowBack className='w-5 h-5 text-base-muted' />           
                     {' '}
                </button>
                               {' '}
                <div>
                                   {' '}
                  <h1 className='text-2xl font-bold text-base-foreground'>
                                        개인 회고 작성하기                
                     {' '}
                  </h1>
                                   {' '}
                  <p className='text-base-muted mt-1'>
                                        나만의 성장 포인트를 찾아보세요.        
                             {' '}
                  </p>
                                 {' '}
                </div>
                             {' '}
              </div>
                           {' '}
              <div className='flex items-center gap-3'>
                               {' '}
                {step === 'setup' && (
                  <Button
                    size='md'
                    color='primary'
                    onClick={generateAIRetro}
                    disabled={isLoadingAI || selectedDevlogIds.length === 0}
                  >
                                        🤖 AI 회고 생성                  {' '}
                  </Button>
                )}
                               {' '}
                {step === 'generated' && (
                  <Button
                    size='md'
                    color='primary'
                    onClick={handleSaveRetro}
                    disabled={!title.trim() || isSubmitting}
                  >
                                       {' '}
                    {isSubmitting ? '저장 중...' : '회고 저장'}               
                     {' '}
                  </Button>
                )}
                               {' '}
                <Button size='md' color='muted' onClick={handleCancel}>
                                    취소                {' '}
                </Button>
                             {' '}
              </div>
                         {' '}
            </div>
                     {' '}
          </div>
                    {/* 진행 단계 표시 */}
                    <RetroProgress currentStep={step} />         {' '}
          {/* 메인 폼 */}         {' '}
          <div className='bg-base-white rounded-xl p-6 shadow-sm'>
                       {' '}
            {step === 'setup' && (
              <div className='space-y-6'>
                                {/* 기본 정보 */}               {' '}
                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                                   {' '}
                  <Input
                    label='회고 제목'
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder='회고 제목을 입력하세요'
                    id='retro-title'
                    name='retro-title'
                  />
                                 {' '}
                </div>
                                {/* 설명 */}               {' '}
                <div>
                                   {' '}
                  <label className='block text-base font-medium text-base-foreground mb-2'>
                                        회고 설명                  {' '}
                  </label>
                                   {' '}
                  <textarea
                    value={description}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                      setDescription(e.target.value)
                    }
                    placeholder='이번 회고의 목적이나 배경을 간단히 설명해주세요'
                    className='w-full h-24 p-4 border border-base-muted rounded-lg resize-none outline-none focus:ring-2 focus:ring-primary-20 focus:border-primary'
                  />
                                 {' '}
                </div>
                                {/* 템플릿 선택 */}               {' '}
                <div>
                                   {' '}
                  <label className='block text-base font-medium text-base-foreground mb-4'>
                                        회고 템플릿 선택                  {' '}
                  </label>
                                   {' '}
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                       {' '}
                    {templates.map((template) => (
                      <div
                        key={template.value}
                        className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                          selectedTemplate === template.value
                            ? 'border-primary bg-primary-bg'
                            : 'border-base-muted hover:border-primary-light'
                        }`}
                        onClick={() => setSelectedTemplate(template.value)}
                      >
                                               {' '}
                        <div className='flex items-start'>
                                                   {' '}
                          <div
                            className={`w-5 h-5 rounded-full border-2 mt-1 mr-3 ${
                              selectedTemplate === template.value
                                ? 'border-primary bg-primary'
                                : 'border-base-muted'
                            }`}
                          >
                                                       {' '}
                            {selectedTemplate === template.value && (
                              <div className='w-full h-full rounded-full bg-white scale-[0.4]'></div>
                            )}
                                                     {' '}
                          </div>
                                                   {' '}
                          <div>
                                                       {' '}
                            <h3 className='font-medium text-base-foreground'>
                                                            {template.label}   
                                                     {' '}
                            </h3>
                                                       {' '}
                            <p className='text-sm text-base-muted mt-1'>
                                                           {' '}
                              {template.description}                         
                               {' '}
                            </p>
                                                     {' '}
                          </div>
                                                 {' '}
                        </div>
                                             {' '}
                      </div>
                    ))}
                                     {' '}
                  </div>
                                 {' '}
                </div>
                                {/* 개발일지 선택 */}               {' '}
                <div>
                                   {' '}
                  <label className='block text-base font-medium text-base-foreground mb-4'>
                                        개발일지 선택                  {' '}
                  </label>
                                   {' '}
                  <div className='flex items-center justify-between p-4 border border-base-muted rounded-lg'>
                                       {' '}
                    <div>
                                           {' '}
                      <p className='text-base-foreground'>
                                                {selectedDevlogIds.length === 0}
                                                  ? '선택된 개발일지가 없습니다'
                                                  : ${selectedDevlogIds.length}
                        개의 개발일지가 선택되었습니다                    
                         {' '}
                      </p>
                                           {' '}
                      <p className='text-sm text-base-muted mt-1'>
                                                회고에 포함할 개발일지를
                        선택하세요                      {' '}
                      </p>
                                         {' '}
                    </div>
                                       {' '}
                    <Button
                      color='primary'
                      onClick={() => setIsDevlogModalOpen(true)}
                    >
                                            개발일지 선택                  
                       {' '}
                    </Button>
                                     {' '}
                  </div>
                                 {' '}
                </div>
                             {' '}
              </div>
            )}
                       {' '}
            {step === 'generated' && aiRetroContent && (
              <div className='space-y-6'>
                               {' '}
                <div>
                                   {' '}
                  <h2 className='text-lg font-semibold text-base-foreground mb-4'>
                                        AI가 생성한 회고 내용을 확인하고
                    수정하세요                  {' '}
                  </h2>
                                   {' '}
                  <RetroContentEditor
                    template={selectedTemplate}
                    content={aiRetroContent}
                    onContentChange={handleContentChange}
                  />
                                 {' '}
                </div>
                                {/* 최종 확인을 위한 요약 */}               {' '}
                <div className='bg-base-muted-30 p-4 rounded-lg'>
                                   {' '}
                  <h3 className='font-medium text-base-foreground mb-2'>
                                        회고 요약                  {' '}
                  </h3>
                                   {' '}
                  <div className='space-y-2 text-sm'>
                                       {' '}
                    <p>
                                           {' '}
                      <span className='font-medium'>제목:</span> {title}       
                                 {' '}
                    </p>
                                       {' '}
                    <p>
                                           {' '}
                      <span className='font-medium'>설명:</span>                
                            {description || '없음'}                   {' '}
                    </p>
                                       {' '}
                    <p>
                                           {' '}
                      <span className='font-medium'>템플릿:</span>              
                             {' '}
                      {
                        templates.find((t) => t.value === selectedTemplate)
                          ?.label
                      }
                                         {' '}
                    </p>
                                       {' '}
                    <p>
                                           {' '}
                      <span className='font-medium'>선택된 개발일지:</span>    
                                        {selectedDevlogIds.length}개            
                             {' '}
                    </p>
                                     {' '}
                  </div>
                                 {' '}
                </div>
                             {' '}
              </div>
            )}
                     {' '}
          </div>
                 {' '}
        </div>
             {' '}
      </div>
         {' '}
    </>
  );
};
export default PersonalCreateRetro;
