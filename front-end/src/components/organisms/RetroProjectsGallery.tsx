// src/components/organisms/RetroProjectsGallery.tsx
import React, { useMemo, useState } from 'react';
import { RetroProjectCard } from '@/components/organisms/RetroProjectCard';
import type { RetroProjectListItem } from '@/types/retroProject';

type Tab = 'all' | 'personal' | 'team';
type Sort = 'latest' | 'oldest';

export const RetroProjectsGallery: React.FC<{
  projects: RetroProjectListItem[];
  onCreate?: () => void;
  onOpen?: (id: number) => void;
}> = ({ projects, onCreate, onOpen }) => {
  const [tab, setTab] = useState<Tab>('all');
  const [sortBy, setSortBy] = useState<Sort>('latest');

  const view = useMemo(() => {
    const filtered =
      tab === 'all'
        ? projects
        : projects.filter((p) => (tab === 'personal' ? !p.isTeam : p.isTeam));

    const sorted = [...filtered].sort((a, b) => {
      const A = new Date(a.createdAt).getTime();
      const B = new Date(b.createdAt).getTime();
      return sortBy === 'latest' ? B - A : A - B;
    });

    return sorted;
  }, [projects, tab, sortBy]);

  return (
    <section className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
      <div className='flex flex-wrap items-center gap-3 mb-6'>
        {/* 필터 탭 */}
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

        {/* 정렬 */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as Sort)}
          className='ml-auto px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-700'
        >
          <option value='latest'>최신순</option>
          <option value='oldest'>오래된순</option>
        </select>

        {/* 생성 버튼 */}
        <button
          onClick={onCreate}
          type='button'
          className='px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-900 text-sm font-medium shadow-sm'
        >
          + 새 프로젝트 생성하기
        </button>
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
            />
          ))}
        </div>
      )}
    </section>
  );
};
