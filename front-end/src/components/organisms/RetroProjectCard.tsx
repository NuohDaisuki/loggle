// src/components/molecules/RetroProjectCard.tsx
import React from 'react';

export type RetroProjectType = 'personal' | 'team';

export interface RetroProject {
  id: number;
  title: string;
  type: RetroProjectType; // 'personal' | 'team'
  createdAt: string; // ISO string
}

const formatDate = (iso: string) => {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
};

export const RetroProjectCard: React.FC<{
  project: RetroProject;
  onClick?: (id: number) => void;
}> = ({ project, onClick }) => {
  const badge =
    project.type === 'personal'
      ? { text: '개인', cls: 'bg-gray-700 text-white' }
      : { text: '팀', cls: 'bg-gray-700 text-white' };

  return (
    <button
      onClick={() => onClick?.(project.id)}
      className='w-full text-left rounded-2xl bg-white shadow-sm border border-gray-100 p-5 transition hover:shadow-md'
    >
      <div className='flex items-start justify-between'>
        <h3 className='text-lg font-semibold text-gray-900 truncate'>
          {project.title}
        </h3>
        <span className={`ml-3 px-2.5 py-1 text-xs rounded-full ${badge.cls}`}>
          {badge.text}
        </span>
      </div>
      <div className='mt-10 text-right text-sm text-gray-500'>
        {formatDate(project.createdAt)}
      </div>
    </button>
  );
};
