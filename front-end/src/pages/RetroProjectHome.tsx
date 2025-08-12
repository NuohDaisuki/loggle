import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { Button } from '@/components/atoms/Button';
import { retroProjectService } from '@/services/retroProjectService';
import type { RetroProjectDetail } from '@/types/retroProject';

// (임시) 로그인 사용자 id – 실제론 auth에서 주입
const CURRENT_USER_ID = 101;

export default function RetroProjectHome() {
  const { id } = useParams<{ id: string }>();
  const pid = Number(id);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [data, setData] = useState<RetroProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!pid) return;
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const detail = await retroProjectService.detail(pid);
        if (mounted) setData(detail);
      } catch (e) {
        console.error(e);
        if (mounted) setErr('프로젝트 정보를 불러오지 못했어요.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [pid]);

  const isOwner = data && data.ownerId === CURRENT_USER_ID;

  return (
    <>
      <SEO
        title={data ? data.title : '회고 프로젝트'}
        description='회고 프로젝트 상세'
      />
      <div className='w-full h-screen flex bg-gradient-to-br from-gray-50 to-gray-100'>
        <div className='hidden lg:block w-[14.875rem] flex-shrink-0'>
          <Sidebar />
        </div>
        <MSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <div className='flex-1 flex flex-col min-w-0'>
          {/* 헤더 */}
          <div className='sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200/50 px-4 lg:px-8 py-4'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className='lg:hidden p-2 hover:bg-gray-100 rounded-lg'
                >
                  <IoMdMenu className='w-6 h-6 text-gray-600' />
                </button>
                <h1 className='text-xl font-semibold text-gray-800 hidden sm:block'>
                  {data ? data.title : '프로젝트'}
                </h1>
              </div>

              {/* 헤더 오른쪽: 개인/팀 뱃지 + 팀이면 구성원 버튼 */}
              {data && (
                <div className='flex items-center gap-2'>
                  <span className='px-3 py-1 text-xs rounded-full bg-gray-800 text-white'>
                    {data.isTeam ? '팀 프로젝트' : '개인 프로젝트'}
                  </span>
                  {data.isTeam && (
                    <Button
                      size='sm'
                      width='fit'
                      color='muted'
                      onClick={() => {
                        /* 구성원 모달 열기 등 */
                      }}
                    >
                      구성원 보기
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 본문 */}
          <div className='flex-1 overflow-y-auto px-4 lg:px-8 py-6 space-y-6'>
            {loading ? (
              <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
                불러오는 중...
              </section>
            ) : err ? (
              <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-red-500'>
                {err}
              </section>
            ) : !data ? (
              <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
                프로젝트를 찾을 수 없습니다.
              </section>
            ) : (
              <>
                {/* 프로젝트 소개 */}
                <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
                  <h2 className='text-lg font-semibold text-gray-800 mb-2'>
                    프로젝트 정보
                  </h2>
                  <p className='text-gray-700 mb-2'>
                    생성일:{' '}
                    {new Date(data.createdAt).toLocaleDateString('ko-KR')}
                  </p>
                  {data.description && (
                    <p className='text-gray-700 whitespace-pre-wrap'>
                      {data.description}
                    </p>
                  )}
                </section>

                {/* 회고 폴더 리스트 (자리만) */}
                <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
                  <div className='flex items-center justify-between mb-4'>
                    <h2 className='text-lg font-semibold text-gray-800'>
                      회고 폴더
                    </h2>
                    <Button
                      size='sm'
                      width='fit'
                      color='primary'
                      onClick={() => {
                        /* 폴더 생성 */
                      }}
                    >
                      + 새 폴더
                    </Button>
                  </div>
                  <div className='text-gray-500'>아직 폴더가 없어요.</div>
                </section>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 관리자 전용 플로팅 버튼 (우하단) */}
      {data && isOwner && (
        <div className='fixed right-6 bottom-6'>
          <Button
            size='md'
            width='fit'
            color='secondary'
            onClick={() => {
              /* 프로젝트 관리 진입 */
            }}
            className='shadow-lg'
          >
            프로젝트 관리
          </Button>
        </div>
      )}
    </>
  );
}
