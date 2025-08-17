// components/organisms/RetroFolders.tsx

import { Button } from '@/components/atoms/Button';
import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { IoEllipsisVertical, IoPencil, IoTrash, IoFolder } from 'react-icons/io5';
import type { RetroFolder } from '@/types/retro';
import { retroFolderService } from '@/services/retroFolderService';

interface RetroFoldersProps {
  retroFolders?: RetroFolder[];
  retroProjectId?: number;
  onEdit?: (folder: RetroFolder) => void;
  onDelete?: (folder: RetroFolder) => void;
  canManage?: boolean;
  sortOrder?: 'latest' | 'oldest';
}

const RetroFolders = ({
  retroFolders: propRetroFolders,
  retroProjectId: propRetroProjectId,
  onEdit,
  onDelete,
  canManage = false,
  sortOrder = 'latest',
}: RetroFoldersProps) => {
  const [retroFolders, setRetroFolders] = useState<RetroFolder[]>([]);
  const [, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId: string }>();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const isDownRef = useRef(false);

  const intervalRef = useRef<number | null>(null);

  // 현재 프로젝트 ID 결정
  const currentRetroProjectId =
    propRetroProjectId || parseInt(projectId || '0');

  // 날짜 포맷팅 함수
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      // Invalid Date 체크
      if (isNaN(date.getTime())) {
        return '날짜 없음';
      }
      return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
    } catch (error) {
      return '날짜 없음';
    }
  };

  // API에서 회고 폴더 데이터 가져오기
  useEffect(() => {
    // props로 받은 회고 폴더가 있으면 사용, 없으면 API 호출
    if (propRetroFolders && propRetroFolders.length > 0) {
      setRetroFolders(propRetroFolders);
      return;
    }

    if (!currentRetroProjectId) {
      setError('프로젝트 ID가 없습니다.');
      return;
    }

    // async/await 방식으로 API 호출
    const fetchRetroFolders = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await retroFolderService.list(currentRetroProjectId);
        console.log('회고 폴더 목록 로드 성공:', response);
        setRetroFolders(response.data);
      } catch (error) {
        console.error('회고 폴더 목록 로드 실패:', error);
        setError('회고 폴더 목록을 불러올 수 없습니다');
      } finally {
        setIsLoading(false);
      }
    };

    fetchRetroFolders();
  }, [propRetroFolders, currentRetroProjectId]);


  // 자동 스크롤 관련 함수들
  const getStepSize = () => {
    const track = trackRef.current;
    if (!track) return 0;
    const children = track.children;
    if (children.length < 2) {
      return children[0]
        ? (children[0] as HTMLElement).getBoundingClientRect().width
        : 0;
    }
    const a = (children[0] as HTMLElement).getBoundingClientRect().left;
    const b = (children[1] as HTMLElement).getBoundingClientRect().left;
    const delta = Math.abs(b - a);
    return delta || (children[0] as HTMLElement).getBoundingClientRect().width;
  };

  const startAutoScroll = () => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
    }
    intervalRef.current = window.setInterval(() => {
      if (isDownRef.current) return;
      const track = trackRef.current;
      if (!track) return;
      const step = getStepSize();
      if (step <= 0) return;

      const nextLeft = track.scrollLeft + step;
      const nearEnd = nextLeft + track.clientWidth >= track.scrollWidth - step;
      track.scrollTo({ left: nextLeft, behavior: 'smooth' });

      if (nearEnd) {
        window.setTimeout(() => {
          track.scrollTo({ left: 0, behavior: 'auto' });
        }, 600);
      }
    }, 3000);
  };

  const stopAutoScroll = () => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    startAutoScroll();
    return stopAutoScroll;
  }, [retroFolders.length]);

  // 회고 폴더 클릭 핸들러 - RetroList 페이지로 이동
  const handleRetroFolderClick = (retroFolderId: number) => {
    navigate(
      `/retro-projects/${currentRetroProjectId}/folders/${retroFolderId}/retros`
    );
  };

  // 폴더 수정 핸들러
  const handleEditFolder = (folder: RetroFolder) => {
    setOpenMenuId(null);
    onEdit?.(folder);
  };

  // 폴더 삭제 핸들러
  const handleDeleteFolder = (folder: RetroFolder) => {
    setOpenMenuId(null);
    onDelete?.(folder);
  };

  // 메뉴 토글 핸들러
  const handleMenuToggle = (folderId: number) => {
    setOpenMenuId(openMenuId === folderId ? null : folderId);
  };

  // 외부 클릭 시 메뉴 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // 설정 버튼이나 드롭다운 메뉴 내부 클릭은 무시
      if (target.closest('.settings-menu') || target.closest('.dropdown-menu')) {
        return;
      }
      setOpenMenuId(null);
    };

    // 약간의 지연을 두어 버튼 클릭 이벤트가 먼저 처리되도록 함
    const timeoutId = setTimeout(() => {
      document.addEventListener('click', handleClickOutside);
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  // 로딩 상태
  // if (isLoading) {
  //   return (
  //     <div className='flex justify-center items-center h-32'>
  //       <div className='text-base-muted'>회고 폴더 목록을 불러오는 중...</div>
  //     </div>
  //   );
  // }

  // 에러 상태
  if (error) {
    return (
      <div className='flex justify-center items-center h-32'>
        <div className='text-red-500'>{error}</div>
      </div>
    );
  }

  // // 회고 폴더가 없는 경우
  // if (retroFolders.length === 0) {
  //   return (
  //     <div className='flex justify-center items-center h-32'>
  //       <div className='text-base-muted'>생성된 회고 폴더가 없습니다.</div>
  //     </div>
  //   );
  // }

   // 정렬된 폴더 목록 생성
    const sortedFolders = [...retroFolders].sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === 'latest' ? dateB - dateA : dateA - dateB;
    });

  return (
    <div className='space-y-3'>
      {sortedFolders.map((folder, index) => (
        <div key={folder.retroFolderId || `retro-folder-${index}`} className='relative'>
          <div
             onClick={() => handleRetroFolderClick(folder.retroFolderId)}
             className='flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors group'
           >
            <div className='flex items-center gap-3'>
               <div className='w-12 h-12 bg-primary/85 rounded-lg flex items-center justify-center'>
                 <IoFolder className='w-6 h-6 text-white' />
               </div>
               <div>
                  <h3 className='font-medium text-gray-900 text-base'>{folder.title}</h3>
                  <p className='text-xs text-gray-400'>{new Date(folder.createdAt).toLocaleDateString('ko-KR', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                  }).replace(/\./g, '.')}</p>
                </div>
            </div>
            
             {/* 관리자 메뉴 버튼 */}
              {canManage && (
                <div className='absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity settings-menu'>
                  <Button
                    variant='icon'
                    size='sm'
                    onClick={() => {
                      handleMenuToggle(folder.retroFolderId);
                    }}
                    className='bg-white/80 backdrop-blur-sm hover:bg-white shadow-sm'
                  >
                    <IoEllipsisVertical className='w-4 h-4' />
                  </Button>
                  
                  {/* 드롭다운 메뉴 */}
                  <div
                    className={`absolute right-0 top- bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20 min-w-[100px] dropdown-menu ${
                      openMenuId === folder.retroFolderId ? 'block' : 'hidden'
                    }`}
                  >
                                       <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditFolder(folder);
                      }}
                      className='w-full px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-100 flex items-center gap-2'
                    >
                      <IoPencil className='w-3 h-3' />
                      수정
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteFolder(folder);
                      }}
                      className='w-full px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50 flex items-center gap-2'
                    >
                      <IoTrash className='w-3 h-3' />
                      삭제
                    </button>
                 </div>
               </div>
             )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default RetroFolders;
