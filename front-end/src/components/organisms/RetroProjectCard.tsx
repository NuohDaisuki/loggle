// src/components/molecules/RetroProjectCard.tsx
import React, { useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { IoEllipsisVertical, IoPencil, IoTrash } from 'react-icons/io5';
import type { RetroProjectListItem } from '@/types/retroProject';

const formatDate = (iso: string) => {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
};

export const RetroProjectCard: React.FC<{
  project: RetroProjectListItem;
  onClick?: (id: number) => void;
  onEdit?: (project: RetroProjectListItem) => void;
  onDelete?: (project: RetroProjectListItem) => void;
  canManage?: boolean;
}> = ({ project, onClick, onEdit, onDelete, canManage = false }) => {
  const [showMenu, setShowMenu] = useState(false);

  const badge = project.isTeam
    ? { text: '팀', cls: 'bg-gray-700 text-white' }
    : { text: '개인', cls: 'bg-gray-700 text-white' };

  
  const handleCardClick = (e: React.MouseEvent) => {
    // 메뉴 버튼 클릭 시 카드 클릭 이벤트 방지
    if ((e.target as HTMLElement).closest('.menu-button')) {
      return;
    }
    onClick?.(project.retroProjectId);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    onEdit?.(project);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    onDelete?.(project);
  };

  return (
    <div className='relative block w-full text-left rounded-2xl bg-white shadow-sm border border-gray-100 p-5 transition hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary group'>
             {/* 메뉴 버튼 - 우상단에 배치 */}
       {canManage && (
         <div className='absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity settings-menu'>
           <Button
             variant='icon'
             size='xs'
             onClick={() => {
               setShowMenu(!showMenu);
             }}
             className='menu-button z-10 bg-white/90 backdrop-blur-sm hover:bg-white shadow-sm'
           >
             <IoEllipsisVertical className='w-3 h-3' />
           </Button>
           
           {/* 드롭다운 메뉴 */}
           {showMenu && (
             <div className='absolute right-0 top-7 bg-white/95 rounded-lg shadow-lg border border-gray-200 py-1 z-20 min-w-[100px] dropdown-menu'>
              <button
                onClick={handleEdit}
                className='w-full px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-100 flex items-center gap-2'
              >
                <IoPencil className='w-3 h-3' />
                수정
              </button>
              <button
                onClick={handleDelete}
                className='w-full px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50 flex items-center gap-2'
              >
                <IoTrash className='w-3 h-3' />
                삭제
              </button>
            </div>
          )}
        </div>
      )}

      {/* 카드 내용 */}
      <div onClick={handleCardClick} className='cursor-pointer'>
        <div className='flex items-start justify-between'>
          <h3 className='text-lg font-semibold text-gray-900 truncate pr-8'>
            {project.title}
          </h3>
          <span className={`px-2.5 py-1 text-xs rounded-full ${badge.cls}`}>
            {badge.text}
          </span>
        </div>
        <div className='mt-10 text-right text-sm text-gray-500'>
          {formatDate(project.createdAt)}
        </div>
      </div>
    </div>
  );
};
