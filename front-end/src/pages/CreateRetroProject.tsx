// src/pages/CreateRetroProject.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { SEO } from '@/components/SEO';
import WSidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { Input } from '@/components/atoms/Input';
import { Button } from '@/components/atoms/Button';
import { ErrorAlert } from '@/components/organisms/ErrorAlert';
import { IoMdMenu, IoMdArrowBack } from 'react-icons/io';
import { useNavigate } from 'react-router-dom';
import { retroProjectService } from '@/services/retroProjectService';

// 새로 추가되는 서비스 (가정)
// 실제 엔드포인트/응답스키마에 맞게 구현 필요
// import { devlogSelectionService } from '@/services/devlogSelectionService';

type RetroType = 'personal' | 'team';

const SegmentedToggle: React.FC<{
  value: RetroType;
  onChange: (v: RetroType) => void;
}> = ({ value, onChange }) => {
  return (
    <div className='space-y-3'>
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
          className='px-5 py-2 rounded-full text-sm font-medium text-gray-400 cursor-not-allowed'
          disabled
        >
          팀 (준비중)
        </button>
      </div>
      <div className='flex items-center gap-2 text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2'>
        <span className='text-amber-500'>⚠️</span>
        <span>팀 회고 기능은 현재 준비 중입니다. 곧 만나보실 수 있어요!</span>
      </div>
    </div>
  );
};

// type DevlogProject = {
//   id: number;
//   title: string;
// };

// 커스텀 드롭다운 컴포넌트
// const CustomDropdown: React.FC<{
//   options: DevlogProject[];
//   value: number | '';
//   onChange: (value: number | '') => void;
//   placeholder: string;
//   disabled?: boolean;
//   error?: boolean;
// }> = ({ options, value, onChange, placeholder, disabled = false, error = false }) => {
//   const [isOpen, setIsOpen] = useState(false);
//   const dropdownRef = useRef<HTMLDivElement>(null);

//   const selectedOption = options.find(option => option.id === value);

//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
//         setIsOpen(false);
//       }
//     };

//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

//   return (
//     <div className="relative flex-1" ref={dropdownRef}>
//       <button
//         type="button"
//         onClick={() => !disabled && setIsOpen(!isOpen)}
//         disabled={disabled}
//         className={`w-full flex items-center justify-between px-3 py-3 text-sm bg-white border rounded-md
//           ${error ? 'border-red-500' : 'border-gray-300'}
//           ${disabled ? 'bg-gray-50 cursor-not-allowed' : 'hover:border-gray-400'}
//           focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400`}
//       >
//         <span className={selectedOption ? 'text-gray-900' : 'text-gray-500'}>
//           {selectedOption ? selectedOption.title : placeholder}
//         </span>
//         <IoMdArrowDropdown 
//           className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} 
//         />
//       </button>
      
//       {isOpen && !disabled && (
//         <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
//           {/* 기본 옵션 (null) */}
//           <button
//             type="button"
//             onClick={() => {
//               onChange('');
//               setIsOpen(false);
//             }}
//             className="w-full px-3 py-3 text-sm text-left hover:bg-gray-100 focus:bg-gray-100 focus:outline-none text-gray-500"
//           >
//             {placeholder}
//           </button>
          
//           {options.length === 0 ? (
//             <div className="px-3 py-3 text-sm text-gray-500">
//               선택할 수 있는 옵션이 없습니다.
//             </div>
//           ) : (
//             options.map((option) => (
//               <button
//                 key={option.id}
//                 type="button"
//                 onClick={() => {
//                   onChange(option.id);
//                   setIsOpen(false);
//                 }}
//                 className="w-full px-3 py-3 text-sm text-left hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
//               >
//                 {option.title}
//               </button>
//             ))
//           )}
//         </div>
//       )}
//     </div>
//   );
// };

export default function CreateRetroProject() {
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
  // 개인용 필드: devlogProjectId 선택
  const [devlogProjectId, ] = useState<number | ''>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 에러 상태
  const [formErrors, setFormErrors] = useState<{
    general?: string;
    title?: string;
    devlogProjectId?: string;
  }>({});

  // Devlog 프로젝트 목록 상태
  // const [devlogList, setDevlogList] = useState<DevlogProject[]>([]);
  // const [isDevlogLoading, setIsDevlogLoading] = useState(false);
  const [devlogError, ] = useState<string | undefined>(undefined);

  const isPersonal = useMemo(() => type === 'personal', [type]);

  // Devlog 프로젝트 목록 로드
  // const loadDevlogProjects = async () => {
  //   setIsDevlogLoading(true);
  //   setDevlogError(undefined);
  //   try {
  //     const res = await devlogSelectionService.getProjects();
  //     // ProjectGetResponse.type 구조에 맞춰 data 할당
  //     const list = res.data; // [{projectId, title, description?}, ...]
  //     // RetroCreate 전용 state에 맞게 변환
  //     setDevlogList(
  //       list.map((p) => ({ id: p.devlogProjectId, title: p.title }))
  //     );

  //     setDevlogProjectId((prev) => {
  //       if (!prev) return '';
  //       const exists = list.some((p) => p.devlogProjectId === prev);
  //       return exists ? prev : '';
  //     });
  //   } catch (e: any) {
  //     setDevlogError(
  //       e?.response?.data?.message ??
  //         '개발일지 프로젝트 목록을 불러오지 못했습니다.'
  //     );
  //     setDevlogList([]);
  //     setDevlogProjectId('');
  //   } finally {
  //     setIsDevlogLoading(false);
  //   }
  // };

  // 처음 로드 + 개인/팀 전환 시 개인이면 목록 로딩
  // useEffect(() => {
  //   if (isPersonal) {
  //     loadDevlogProjects();
  //   }
  // }, [isPersonal]);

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
      // API 명세 반영: 개인/팀에 따라 payload 분기
      const payload: any = isPersonal
        ? {
            title: title.trim(),
            isTeam: false,
            devlogProjectId: devlogProjectId, // number
          }
        : {
            title: title.trim(),
            isTeam: true,
          };

      await retroProjectService.create(payload);

      // 응답 data:null이므로 생성 ID 없음 → 일단 목록으로 이동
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
        {devlogError && <ErrorAlert>{devlogError}</ErrorAlert>}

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

          {/* 개인 선택 시: Devlog 프로젝트 선택 */}
          {/* {isPersonal && (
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
          )} */}

          {/* 하단 버튼 */}
          <div className='mt-10 flex justify-end gap-3'>
            <Button
              type='button'
              color='muted'
              onClick={() => navigate(-1)}
              size='md'
            >
              취소
            </Button>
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
