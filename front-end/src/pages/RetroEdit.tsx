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
  isTeam: boolean;
  content: {
    keep: string;
    problem: string;
    try: string;
  };
}

const RetroEdit: React.FC = () => {
  const { projectId, retroId } = useParams<{
    projectId: string;
    retroId: string;
  }>();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [retro, setRetro] = useState<RetroDetailData | null>(null);
  // const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    keep: '',
    problem: '',
    try: '',
  });

  useEffect(() => {
    fetchRetroDetail();
  }, [retroId]);

  const fetchRetroDetail = async () => {
    try {
      const response = await fetch(`/api/v1/retros/${retroId}`);
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      const result = await response.json();
      setRetro(result.data);

      setFormData({
        title: result.data.title || '',
        description: result.data.description || '',
        keep: result.data.content.keep || '',
        problem: result.data.content.problem || '',
        try: result.data.content.try || '',
      });
    } catch (error) {
      console.error('회고 불러오기 실패:', error);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload: any = {
      content: {
        keep: formData.keep,
        problem: formData.problem,
        try: formData.try,
      },
    };

    // 개인 프로젝트면 제목, 설명 포함
    if (!retro?.isTeam) {
      payload.title = formData.title;
      payload.description = formData.description;
    }

    try {
      const response = await fetch(`/api/v1/retros/${retroId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      showToast('success', '회고가 수정되었습니다');
      navigate(`/projects/${projectId}/retros/${retroId}`);
    } catch (error) {
      console.error('회고 수정 실패:', error);
      showToast('error', '회고를 수정할 수 없습니다');
    }
  };

  // if (isLoading) return <LoadingScreen type='initial' />;
  if (!retro) return <div className='p-4'>회고를 찾을 수 없습니다.</div>;

  return (
    <>
      <NetworkStatus />
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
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
                onClick={() => navigate(-1)}
                className='p-2 hover:bg-base-muted-30 rounded-lg'
              >
                <IoArrowBack className='w-5 h-5' />
              </button>
            </div>

            <form onSubmit={handleSubmit} className='space-y-4'>
              {!retro.isTeam && (
                <>
                  <input
                    type='text'
                    placeholder='제목'
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className='input input-bordered w-full'
                  />
                  <input
                    type='text'
                    placeholder='설명'
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className='input input-bordered w-full'
                  />
                </>
              )}

              <textarea
                placeholder='Keep'
                value={formData.keep}
                onChange={(e) =>
                  setFormData({ ...formData, keep: e.target.value })
                }
                className='textarea textarea-bordered w-full'
              />
              <textarea
                placeholder='Problem'
                value={formData.problem}
                onChange={(e) =>
                  setFormData({ ...formData, problem: e.target.value })
                }
                className='textarea textarea-bordered w-full'
              />
              <textarea
                placeholder='Try'
                value={formData.try}
                onChange={(e) =>
                  setFormData({ ...formData, try: e.target.value })
                }
                className='textarea textarea-bordered w-full'
              />

              <Button type='submit' color='primary'>
                수정 완료
              </Button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default RetroEdit;
