// src/pages/RetroProjects.tsx
import { useEffect, useState } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { RetroProjectsGallery } from '@/components/organisms/RetroProjectsGallery';
import type { RetroProjectListItem } from '@/types/retroProject';
import { retroProjectService } from '@/services/retroProjectService';
import { useNavigate } from 'react-router-dom';
import LogoutButton from '@/components/atoms/LogoutButton';

export default function RetroProjects() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [projects, setProjects] = useState<RetroProjectListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const run = async () => {
      try {
        setLoading(true);
        setErr(null);
        const data = await retroProjectService.list();
        setProjects(data);
      } catch (e) {
        setErr('프로젝트 목록을 불러오지 못했습니다.');
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

    // 프로젝트 카드 클릭 핸들러 - isTeam에 따라 다른 페이지로 이동
  const handleProjectOpen = (id: number) => {
    // 클릭된 프로젝트 찾기
    const project = projects.find(p => p.retroProjectId === id);
    
    if (!project) {
      console.error('프로젝트를 찾을 수 없습니다:', id);
      return;
    }

    // isTeam 값에 따라 다른 페이지로 이동
    if (project.isTeam) {
      // 팀 프로젝트 → 회고 폴더 리스트 페이지
      navigate(`/retro-projects/${id}/folders`);
    } else {
      // 개인 프로젝트 → 개인 회고 리스트 페이지  
      navigate(`/retro-projects/${id}/retros`);
    }
  };

  return (
    <>
      <SEO
        title='회고 프로젝트 | Loggle'
        description='로글의 회고 프로젝트 홈입니다.'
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
                  회고 대시보드
                </h1>
              </div>
              <div className='flex items-center gap-2'>
                <LogoutButton />
              </div>
            </div>
          </div>

          <div className='flex-1 overflow-y-auto px-4 lg:px-8 py-6 space-y-6'>
            {loading ? (
              <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center text-gray-500'>
                불러오는 중...
              </section>
            ) : err ? (
              <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center text-red-500'>
                {err}
              </section>
            ) : (
              <RetroProjectsGallery
                projects={projects ?? []}
                onCreate={() => navigate('/retro-projects/create')}
                onOpen={handleProjectOpen}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
