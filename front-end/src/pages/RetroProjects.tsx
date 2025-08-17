// src/pages/RetroProjects.tsx
import { useEffect, useState, useMemo } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { RetroProjectsGallery } from '@/components/organisms/RetroProjectsGallery';
import ConfirmModal from '@/components/organisms/ConfirmModal';
import type { RetroProjectListItem } from '@/types/retroProject';
import { retroProjectService } from '@/services/retroProjectService';
import { useNavigate } from 'react-router-dom';
import LogoutButton from '@/components/atoms/LogoutButton';

export default function RetroProjects() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [projects, setProjects] = useState<RetroProjectListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'latest' | 'oldest'>('latest');
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    project: RetroProjectListItem | null;
  }>({ isOpen: false, project: null });

  const navigate = useNavigate();

  // 정렬된 프로젝트 목록
  const sortedProjects = useMemo(() => {
    return [...projects].sort((a, b) => {
      const A = new Date(a.createdAt).getTime();
      const B = new Date(b.createdAt).getTime();
      return sortOrder === 'latest' ? B - A : A - B;
    });
  }, [projects, sortOrder]);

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
      // navigate(`/retro-projects/${id}/folders`)
      // 팀 프로젝트 - 개발 중 안내
      navigate('/error');
      return;
    } else {
      // 개인 프로젝트 → 개인 회고 리스트 페이지  
      navigate(`/retro-projects/${id}/retros`);
    }
  };

  // 프로젝트 수정 핸들러
  const handleEditProject = (project: RetroProjectListItem) => {
    navigate(`/retro-projects/${project.retroProjectId}/edit`);
  };

  // 프로젝트 삭제 핸들러
  const handleDeleteProject = (project: RetroProjectListItem) => {
    setDeleteModal({ isOpen: true, project });
  };

  // 삭제 확인 핸들러
  const handleConfirmDelete = async () => {
    if (!deleteModal.project) return;

    try {
      setLoading(true);
      await retroProjectService.remove(deleteModal.project.retroProjectId);
      
      // 목록에서 제거
      setProjects(prev => prev.filter(p => p.retroProjectId !== deleteModal.project!.retroProjectId));
      
      // 모달 닫기
      setDeleteModal({ isOpen: false, project: null });
    } catch (error) {
      console.error('프로젝트 삭제 실패:', error);
      setErr('프로젝트 삭제에 실패했습니다.');
    } finally {
      setLoading(false);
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
                <>
                 <RetroProjectsGallery
                   projects={sortedProjects ?? []}
                   onOpen={handleProjectOpen}
                   onEdit={handleEditProject}
                   onDelete={handleDeleteProject}
                   canManage={true} // 모든 사용자가 관리 가능하도록 설정 (실제로는 권한 체크 필요)
                   sortOrder={sortOrder}
                   onSortChange={setSortOrder}
                   onCreate={() => navigate('/retro-projects/create')}
                 />
              </>
            )}
          </div>
        </div>
      </div>

      {/* 삭제 확인 모달 */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, project: null })}
        onConfirm={handleConfirmDelete}
        title="프로젝트 삭제"
        message={`"${deleteModal.project?.title}" 프로젝트를 삭제하시겠습니까?\n\n이 작업은 되돌릴 수 없으며, 관련된 모든 회고도 함께 삭제됩니다.`}
        confirmText="삭제"
        cancelText="취소"
        confirmColor="muted"
      />


    </>
  );
}
