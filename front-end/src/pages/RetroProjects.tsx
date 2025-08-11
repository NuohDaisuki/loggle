// src/pages/RetroProjects.tsx
import { useState } from 'react';
import Sidebar from '@/components/organisms/WSidebar';
import MSidebar from '@/components/organisms/MSidebar';
import { SEO } from '@/components/SEO';
import { IoMdMenu } from 'react-icons/io';
import { RetroProjectsGallery } from '@/components/organisms/RetroProjectsGallery';
import type { RetroProject } from '@/components/organisms/RetroProjectCard';
import { useNavigate } from 'react-router-dom';

const DUMMY: RetroProject[] = [
  {
    id: 1,
    title: '프로젝트 1',
    type: 'personal',
    createdAt: '2025-07-03T09:00:00Z',
  },
  {
    id: 2,
    title: '프로젝트 2',
    type: 'team',
    createdAt: '2025-07-03T09:00:00Z',
  },
  {
    id: 3,
    title: '프로젝트 3',
    type: 'personal',
    createdAt: '2025-07-02T09:00:00Z',
  },
  {
    id: 4,
    title: '프로젝트 4',
    type: 'personal',
    createdAt: '2025-07-02T09:00:00Z',
  },
  {
    id: 5,
    title: '프로젝트 5',
    type: 'team',
    createdAt: '2025-07-01T09:00:00Z',
  },
  {
    id: 6,
    title: '프로젝트 6',
    type: 'team',
    createdAt: '2025-07-01T09:00:00Z',
  },
];

export default function RetroProjects() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();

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
                  프로젝트
                </h1>
              </div>
            </div>
          </div>

          <div className='flex-1 overflow-y-auto px-4 lg:px-8 py-6 space-y-6'>
            <RetroProjectsGallery
              projects={DUMMY}
              onCreate={() => navigate('/retro-projects/create')}
              onOpen={(id) => navigate(`/retro-projects/${id}`)}
            />
          </div>
        </div>
      </div>
    </>
  );
}
