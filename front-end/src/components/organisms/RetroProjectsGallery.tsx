// src/components/organisms/RetroProjectsGallery.tsx
import React, { useMemo, useState } from 'react';
import { RetroProjectCard } from '@/components/organisms/RetroProjectCard';
import { Button } from '@/components/atoms/Button';
import { IoAdd } from 'react-icons/io5';
import type { RetroProjectListItem } from '@/types/retroProject';

type Tab = 'all' | 'personal' | 'team';


export const RetroProjectsGallery: React.FC<{
  projects: RetroProjectListItem[];
  onOpen?: (id: number) => void;
  onEdit?: (project: RetroProjectListItem) => void;
  onDelete?: (project: RetroProjectListItem) => void;
  canManage?: boolean;
  sortOrder?: 'latest' | 'oldest';
  onSortChange?: (order: 'latest' | 'oldest') => void;
  onCreate?: () => void;
}> = ({ projects, onOpen, onEdit, onDelete, canManage = false, sortOrder = 'latest', onSortChange, onCreate }) => {
  const [tab, setTab] = useState<Tab>('all');

  const view = useMemo(() => {
    const filtered =
      tab === 'all'
        ? projects
        : projects.filter((p) => (tab === 'personal' ? !p.isTeam : p.isTeam));

    return filtered;
  }, [projects, tab]);

  return (
    <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
      <div className='flex items-center justify-between mb-6'>
        {/* 좌측: 필터 탭 */}
        <div className='inline-flex rounded-full bg-gray-100 p-1 shadow-sm'>
          {(['all', 'personal', 'team'] as Tab[]).map((t) => {
            const label =
              t === 'all' ? '전체' : t === 'personal' ? '개인' : '팀';
            const active = tab === t;
            return (
              <button
                key={t}
                onClick={() => setTab(t)}
                type='button'
                className={`px-4 py-2 rounded-full text-sm transition ${
                  active
                    ? 'bg-white shadow text-gray-900'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* 우측: 정렬 버튼과 생성 버튼 */}
        <div className='flex items-center gap-3'>
          {/* 정렬 버튼 */}
          <div className='flex rounded-full bg-gray-100 p-1 text-sm font-medium'>
            <Button
              variant="toggle"
              onClick={() => onSortChange?.('latest')}
              active={sortOrder === 'latest'}
              className='px-4 py-2'
            >
              최신순
            </Button>
            <Button
              variant="toggle"
              onClick={() => onSortChange?.('oldest')}
              active={sortOrder === 'oldest'}
              className='px-4 py-2'
            >
              오래된순
            </Button>
          </div>

        </div>
      </div>

      {/* 팀 기능 개발 중 안내 */}
      <div className='mb-5 p-4 bg-blue-50 border border-blue-200 rounded-lg'>
        <div className='flex items-start gap-3'>
          <span className='text-blue-500'>ℹ️</span>
          <div>
            <h3 className='font-medium text-blue-900 mb-1'>
              팀 회고 기능 개발 중
            </h3>
            <p className='text-sm text-blue-700'>
              팀 회고 기능은 현재 개발 중입니다. 개인 회고 기능을 이용해주세요.
            </p>
          </div>
        </div>
      </div>

      {/* 카드 그리드 */}
      {view.length === 0 ? (
        <div className='py-16 text-center text-gray-500'>
          프로젝트가 없습니다.
        </div>
      ) : (
        <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'>
          {view.map((p) => (
            <RetroProjectCard
              key={p.retroProjectId}
              project={p}
              onClick={onOpen}
              onEdit={onEdit}
              onDelete={onDelete}
              canManage={canManage}
            />
          ))}
        </div>
      )}

      <div className='flex justify-end mt-6'>
          {/* 새 프로젝트 생성 버튼 */}
          <Button
            size='sm'
            color='primary'
            onClick={onCreate}
            className='flex items-center gap-2 text-sm'
          >
            <IoAdd className='w-4 h-4' />
            새 프로젝트 생성하기
          </Button>
      </div>
      
    </section>
  );
};
