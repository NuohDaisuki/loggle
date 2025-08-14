import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
// import { LoadingScreen } from '@/components/organisms/LoadingScreen';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { IoArrowBack } from 'react-icons/io5';
import { Toast } from '@/components/retro/common/Toast';
import { NetworkStatus } from '@/components/retro/common/NetworkStatus';
import type { ToastState } from '@/types/retro';

interface RetroDetailData {
  retroId: number;
  title: string;
  description?: string;
  authorId: number;
  createdAt: string;
  projectId: number;
  isTeam: boolean;
  content: {
    keep: string;
    problem: string;
    try: string;
  };
}

const RetroDetail: React.FC = () => {
  const { projectId, retroId } = useParams<{
    projectId: string;
    retroId: string;
  }>();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [retro, setRetro] = useState<RetroDetailData | null>(null);
  // const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null); // 로그인 유저 ID (예: AuthContext로부터)

  useEffect(() => {
    fetchRetroDetail();
    // 로그인 유저 정보 가져오기 (예시)
    setCurrentUserId(123); // 추후 실제 인증에서 가져오세요
  }, [retroId]);

  const fetchRetroDetail = async () => {
    try {
      const response = await fetch(`/api/v1/retros/${retroId}`);
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      const result = await response.json();
      setRetro(result.data);
    } catch (error) {
      console.error('회고 상세 조회 실패:', error);
      showToast('error', '회고 정보를 불러올 수 없습니다');
    } finally {
      // setIsLoading(false);
    }
  };

  const showToast = (
    type: 'success' | 'error' | 'warning' | 'info',
    message: string
  ) => {
    setToast({ type, message });
  };

  const handleGoBack = () => {
    navigate(`/projects/${projectId}/retro-folders`);
  };

  const handleEdit = () => {
    navigate(`/projects/${projectId}/retros/${retroId}/edit`);
  };

  const handleDelete = async () => {
    if (!window.confirm('정말 삭제하시겠습니까?')) return;
    try {
      const response = await fetch(`/api/v1/retros/${retroId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      showToast('success', '회고가 삭제되었습니다');
      navigate(`/projects/${projectId}/retro-folders`);
    } catch (error) {
      console.error('회고 삭제 실패:', error);
      showToast('error', '회고를 삭제할 수 없습니다');
    }
  };

  // if (isLoading) return <LoadingScreen type='initial' />;
  if (!retro) return <div className='p-4'>회고를 찾을 수 없습니다.</div>;

  return (
    <>
      <NetworkStatus />
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <SEO
        title={`${retro.title} | 회고 상세`}
        description={retro.description || ''}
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

        {/* 메인 콘텐츠 */}
        <div className='flex-1 min-w-0 px-4 lg:px-8 py-6 overflow-y-auto'>
          <button
            onClick={() => setIsSidebarOpen(true)}
            className='lg:hidden mb-2 p-2 hover:bg-base-muted-30 rounded-lg'
          >
            <IoMdMenu className='w-6 h-6 text-base-muted' />
          </button>

          <div className='bg-base-white rounded-xl p-6 shadow-sm'>
            <div className='flex items-center justify-between mb-4'>
              <button
                onClick={handleGoBack}
                className='p-2 hover:bg-base-muted-30 rounded-lg'
              >
                <IoArrowBack className='w-5 h-5' />
              </button>
              {currentUserId === retro.authorId && (
                <div className='flex gap-2'>
                  <Button size='sm' color='primary' onClick={handleEdit}>
                    수정
                  </Button>
                  <Button size='sm' color='primary' onClick={handleDelete}>
                    삭제
                  </Button>
                </div>
              )}
            </div>
            <h1 className='text-2xl font-bold'>{retro.title}</h1>
            {retro.description && (
              <p className='text-base-muted mt-1'>{retro.description}</p>
            )}
            <div className='mt-6 space-y-6'>
              <section>
                <h2 className='font-semibold'>Keep</h2>
                <p>{retro.content.keep}</p>
              </section>
              <section>
                <h2 className='font-semibold'>Problem</h2>
                <p>{retro.content.problem}</p>
              </section>
              <section>
                <h2 className='font-semibold'>Try</h2>
                <p>{retro.content.try}</p>
              </section>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RetroDetail;
