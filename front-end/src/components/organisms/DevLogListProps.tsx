import { useMemo } from 'react';
import { Icon } from '@/components/atoms/Icon'; // 별 아이콘 컴포넌트 가정
import type { DevlogsGetItem } from '@/types/devlog';

interface DevLogListProps {
  logs: DevlogsGetItem[];
  onSelect?: (devlogId: number) => void; // 개발일지 클릭 콜백
  onToggleFavorite?: (devlogId: number) => void;
}

const DevLogList = ({ logs, onSelect, onToggleFavorite }: DevLogListProps) => {
  // 최신순 정렬 (생성일 내림차순)
  const sortedLogs = useMemo(
    () =>
      [...logs].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [logs]
  );

  // 날짜 포맷 함수 (ex: '2023-07-30' -> '2023.07.30')
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return ''; // invalid date 처리
    const yyyy = d.getFullYear();
    const mm = (d.getMonth() + 1).toString().padStart(2, '0');
    const dd = d.getDate().toString().padStart(2, '0');
    return `${yyyy}.${mm}.${dd}`;
  };

  return (
    <div className='bg-base-white rounded-xl p-5 shadow-lg max-w-3xl mx-auto'>
      {sortedLogs.length === 0 ? (
        <div className='text-center text-base-muted py-10'>
          개발일지가 없습니다.
        </div>
      ) : (
        <ul className='space-y-3'>
          {sortedLogs.map((log) => (
            <li
              key={log.devlogId}
              className={`flex items-center gap-5 py-1 px-3 rounded-md cursor-pointer hover:bg-base-muted-30 transition-colors duration-200`}
              onClick={() => onSelect && onSelect(log.devlogId)}
            >
              {/* 즐겨찾기 별 */}
              <button
                type='button'
                onClick={() => {
                  onToggleFavorite && onToggleFavorite(log.devlogId);
                }}
                className='focus:outline-none' // 원하는 스타일 추가 가능
                aria-label={log.isFavorite ? '즐겨찾기 해제' : '즐겨찾기 등록'}
              >
                <Icon
                  name={log.isFavorite ? 'starFilled' : 'star'}
                  size={20}
                  className={
                    log.isFavorite ? 'text-primary' : 'text-base-muted'
                  }
                />
              </button>

              {/* 제목/해시태그 묶음 - 바로 이 부분이 핵심 */}
              <div className='flex flex-col md:flex-row md:items-center xl:flex-col xl:items-start flex-1 min-w-0'>
                <div className='text-sm font-semibold truncate text-base-foreground'>
                  {log.title}&nbsp;&nbsp;&nbsp;
                </div>
                <div className='mt-1 md:mt-0 flex flex-wrap gap-2'>
                  {log.tags.map((tag) => (
                    <span
                      key={tag}
                      className='bg-base-muted-30 text-base-foreground text-[10px] font-medium px-2 py-0.5 border border-base-muted rounded-full whitespace-nowrap'
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* 생성일 */}
              <span className='text-sm text-base-muted whitespace-nowrap'>
                {formatDate(log.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default DevLogList;
