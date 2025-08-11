import { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';

// ---- 타입 (간단 버전)
type RetroProjectType = 'personal' | 'team';

interface RetroFolder {
  id: number;
  title: string;
  createdAt: string; // ISO
}

interface RetroProject {
  id: number;
  title: string;
  type: RetroProjectType;
  createdAt: string;
  isAdmin: boolean; // 관리자 여부(오른쪽 하단 버튼 노출 조건)
  membersCount?: number; // 팀일 때만
  folders: RetroFolder[];
}

// ---- 임시 더미 데이터 (라우팅 state 없을 때 fallback)
const MOCK_PROJECTS: RetroProject[] = [
  {
    id: 1,
    title: '로글 만들기 프로젝트(프로젝트 이름)',
    type: 'personal',
    createdAt: '2025-07-01T00:00:00Z',
    isAdmin: true,
    folders: [
      { id: 301, title: '3주차 회고지침~', createdAt: '2025-07-24T00:00:00Z' },
      { id: 302, title: '2주차 회고했던당', createdAt: '2025-07-23T00:00:00Z' },
      {
        id: 303,
        title: '1주차 회고 스따뚜',
        createdAt: '2025-07-22T00:00:00Z',
      },
    ],
  },
  {
    id: 2,
    title: '로글 만들기 프로젝트(프로젝트 이름)',
    type: 'team',
    createdAt: '2025-07-01T00:00:00Z',
    isAdmin: false,
    membersCount: 7,
    folders: [
      { id: 401, title: '3주차 회고', createdAt: '2025-07-24T00:00:00Z' },
      { id: 402, title: '2주차 회고', createdAt: '2025-07-23T00:00:00Z' },
      { id: 403, title: '1주차 회고', createdAt: '2025-07-22T00:00:00Z' },
    ],
  },
];

function formatKoreanDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

const RetroProjectHome = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { state } = useLocation() as { state?: { project?: RetroProject } };

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 우선순위: navigate 시 state.project → 더미에서 id 매칭
  const project: RetroProject | undefined = useMemo(() => {
    if (state?.project) return state.project;
    const pid = Number(id);
    return MOCK_PROJECTS.find((p) => p.id === pid) ?? MOCK_PROJECTS[0];
  }, [id, state?.project]);

  if (!project) {
    return (
      <div className='p-8 text-center text-gray-600'>
        프로젝트를 찾을 수 없습니다.
      </div>
    );
  }

  return (
    <>
      <SEO title='회고 프로젝트 | Loggle' description='회고 프로젝트 홈' />
      <div className='w-full h-screen flex bg-gradient-to-br from-gray-50 to-gray-100'>
        {/* 데스크톱 Sidebar */}
        <div className='hidden lg:block w-[14.875rem] flex-shrink-0'>
          <Sidebar />
        </div>

        {/* 모바일 Sidebar */}
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* 메인 영역 */}
        <div className='flex-1 flex flex-col min-w-0'>
          {/* 헤더 */}
          <div className='sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200/50 px-4 lg:px-8 py-4'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className='lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200'
                >
                  <IoMdMenu className='w-6 h-6 text-gray-600' />
                </button>
                <h1 className='text-xl font-semibold text-gray-800 hidden sm:block'>
                  {project.title}
                </h1>
              </div>

              {/* 헤더 오른쪽: 개인/팀 배지 or 구성원 버튼 */}
              <div className='flex items-center gap-2'>
                {project.type === 'personal' ? (
                  <span className='px-3 py-1 text-sm rounded-full bg-gray-100 text-gray-700'>
                    개인 프로젝트
                  </span>
                ) : (
                  <button
                    type='button'
                    onClick={() => {
                      // 구성원 목록 페이지(또는 모달)로 연결만
                      navigate(`/retro-projects/${project.id}/members`);
                    }}
                    className='px-3 py-1 text-sm rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors'
                  >
                    👥 구성원 목록
                    {typeof project.membersCount === 'number' && (
                      <span className='ml-1 text-gray-500'>
                        ({project.membersCount})
                      </span>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 콘텐츠 */}
          <div className='flex-1 overflow-y-auto px-4 lg:px-8 py-6 space-y-6'>
            {/* 회고 폴더 리스트 섹션 */}
            <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
              <div className='flex items-center justify-between mb-4'>
                <h2 className='text-lg font-medium text-gray-800 flex items-center gap-2'>
                  <div className='w-1 h-6 bg-stone-600 rounded-full' />
                  회고 폴더 리스트
                </h2>
                <button
                  type='button'
                  onClick={() =>
                    navigate(`/retro-projects/${project.id}/folders/new`)
                  }
                  className='px-3 py-2 text-sm font-medium bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors'
                >
                  + 새 회고 폴더 생성하기
                </button>
              </div>

              {project.folders.length === 0 ? (
                <div className='text-center text-gray-500 py-12'>
                  아직 회고 폴더가 없습니다.
                </div>
              ) : (
                <ul className='space-y-3'>
                  {project.folders.map((f) => (
                    <li
                      key={f.id}
                      className='flex items-center justify-between px-4 py-4 border border-gray-100 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors'
                      onClick={() =>
                        navigate(
                          `/retro-projects/${project.id}/folders/${f.id}`
                        )
                      }
                    >
                      <span className='text-gray-800'>{f.title}</span>
                      <span className='text-gray-500 text-sm'>
                        {formatKoreanDate(f.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>

      {/* 관리자만 보이는 오른쪽 하단 고정 버튼 */}
      {project.isAdmin && (
        <div className='fixed right-6 bottom-6'>
          <button
            type='button'
            onClick={() => navigate(`/retro-projects/${project.id}/settings`)}
            className='px-4 py-2 rounded-full shadow-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors'
          >
            프로젝트 관리
          </button>
        </div>
      )}
    </>
  );
};

export default RetroProjectHome;
