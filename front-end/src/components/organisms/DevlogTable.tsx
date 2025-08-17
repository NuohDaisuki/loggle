import { Icon } from '@/components/atoms/Icon';
import type { DevlogsGetItem } from '@/types/devlog';

interface DevlogTableProps {
  logs: DevlogsGetItem[];
  onSelect?: (devlogId: number) => void;
  onToggleFavorite?: (devlogId: number) => void;
}

const DevlogTable = ({ logs, onSelect, onToggleFavorite }: DevlogTableProps) => {
  console.log('logs prop:', logs);
  console.log('logs with favorite:', logs.map(log => ({ id: log.devlogId, title: log.title, favorite: log.favorite })));
  // 날짜 포맷 함수 (ex: '2023-07-30' -> '2023.07.30')
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const yyyy = d.getFullYear();
    const mm = (d.getMonth() + 1).toString().padStart(2, '0');
    const dd = d.getDate().toString().padStart(2, '0');
    return `${yyyy}.${mm}.${dd}`;
  };

  if (logs.length === 0) {
    return (
      <div className='flex justify-center items-center h-32'>
        <div className='text-gray-500'>개발일지가 없습니다.</div>
      </div>
    );
  }

  return (
    <div className='overflow-x-auto'>
      <table className='min-w-full border border-gray-200 rounded-lg overflow-hidden'>
        <thead className='bg-gray-50 border-b border-gray-200'>
          <tr>
            <th className='px-4 py-3 text-left text-sm font-semibold text-gray-700'>
              즐겨찾기
            </th>
            <th className='px-4 py-3 text-left text-sm font-semibold text-gray-700'>
              제목
            </th>
            <th className='px-4 py-3 text-left text-sm font-semibold text-gray-700'>
              해시태그
            </th>
            <th className='px-4 py-3 text-left text-sm font-semibold text-gray-700 hidden sm:table-cell'>
              생성일
            </th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr
              key={log.devlogId}
              onClick={() => onSelect && onSelect(log.devlogId)}
              className='border-b hover:bg-gray-50 transition-colors duration-150 cursor-pointer'
            >
              <td className='px-4 py-3'>
                <button
                  type='button'
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite && onToggleFavorite(log.devlogId);
                  }}
                  className='focus:outline-none'
                  aria-label={log.favorite ? '즐겨찾기 해제' : '즐겨찾기 등록'}
                >
                  <Icon
                    name={log.favorite ? 'starFilled' : 'star'}
                    size={20}
                    className={
                      log.favorite ? 'text-primary' : 'text-gray-400'
                    }
                  />
                </button>
              </td>
              <td className='px-4 py-3 text-sm font-medium text-gray-800'>
                {log.title}
              </td>
              <td className='px-4 py-3'>
                <div className='flex flex-wrap gap-1'>
                  {log.tags.map((tag) => (
                    <span
                      key={tag}
                      className='bg-gray-100 text-gray-700 text-xs font-medium px-2 py-1 border border-gray-200 rounded-full whitespace-nowrap'
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </td>
              <td className='px-4 py-3 text-sm text-gray-500 hidden sm:table-cell'>
                {formatDate(log.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DevlogTable; 