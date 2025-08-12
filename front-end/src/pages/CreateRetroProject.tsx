// src/pages/RetroProjectCreate.tsx
import React, { useEffect, useState } from 'react';
import { SEO } from '@/components/SEO';
import WSidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { Input } from '@/components/atoms/Input';
import { Button } from '@/components/atoms/Button';
import { ErrorAlert } from '@/components/organisms/ErrorAlert';
import { IoMdMenu, IoMdArrowBack } from 'react-icons/io';
import { useNavigate } from 'react-router-dom';
import { retroProjectService } from '@/services/retroProjectService';

type RetroType = 'personal' | 'team';

const SegmentedToggle: React.FC<{
  value: RetroType;
  onChange: (v: RetroType) => void;
}> = ({ value, onChange }) => {
  return (
    <div className='inline-flex items-center rounded-full bg-gray-100 px-1 py-1 shadow-inner'>
      <button
        type='button'
        className={`px-5 py-2 rounded-full text-sm font-medium transition ${
          value === 'personal'
            ? 'bg-white shadow text-gray-900'
            : 'text-gray-600 hover:text-gray-800'
        }`}
        onClick={() => onChange('personal')}
      >
        개인
      </button>
      <button
        type='button'
        className={`px-5 py-2 rounded-full text-sm font-medium transition ${
          value === 'team'
            ? 'bg-white shadow text-gray-900'
            : 'text-gray-600 hover:text-gray-800'
        }`}
        onClick={() => onChange('team')}
      >
        팀
      </button>
    </div>
  );
};

export default function RetroProjectCreate() {
  const navigate = useNavigate();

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
  const [type, setType] = useState<RetroType>('personal');
  const [title, setTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 에러 상태
  const [formErrors, setFormErrors] = useState<{
    general?: string;
    title?: string;
  }>({});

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
      const created = await retroProjectService.create({
        title: title.trim(),
        description: '', // 필요시 채우기
        isTeam: type === 'team',
      });

      // ✅ id 응답이 있으면 상세로 이동
      if (created?.retroProjectId) {
        navigate(`/retro-projects/${created.retroProjectId}`, {
          replace: true,
        });
      } else {
        // (만약 백엔드가 null을 준다면) 목록으로 이동하거나, detail 재호출 전략
        navigate('/retro-projects');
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

  return (
    <div className='flex min-h-screen bg-gray-50'>
      <SEO
        title='새 회고 프로젝트 생성 | Loggle'
        description='회고 프로젝트를 새로 만듭니다.'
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
            onClick={() => navigate(-1)}
            className='p-2 rounded-lg hover:bg-gray-100'
            aria-label='뒤로가기'
          >
            <IoMdArrowBack className='w-6 h-6 text-gray-700' />
          </button>

          <h1 className='text-2xl font-bold'>새 회고 프로젝트 생성</h1>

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
          {/* 유형 선택 */}
          <div className='mb-8'>
            <SegmentedToggle value={type} onChange={setType} />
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
          <div className='mt-10 flex justify-end'>
            <Button
              type='submit'
              color='primary'
              disabled={isSubmitting}
              size='md'
            >
              {isSubmitting ? '생성 중...' : '프로젝트 생성 완료'}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
