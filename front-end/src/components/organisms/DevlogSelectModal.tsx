import React, { useRef, useEffect } from 'react';

interface DevlogProject {
  projectId: number;
  title: string;
  description?: string;
}

interface DevlogForSelection {
  id: number;
  title: string;
  tags: string[];
  createdAt: string;
}

interface DevlogSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  devlogProjects?: DevlogProject[];
  selectedDevlogProjectId?: number | null;
  setSelectedDevlogProjectId?: (id: number) => void;
  devlogs: DevlogForSelection[];
  selectedDevlogIds: number[];
  setSelectedDevlogIds: React.Dispatch<React.SetStateAction<number[]>>;
  onConfirm: () => void;
}

const DevlogSelectModal: React.FC<DevlogSelectModalProps> = ({
  isOpen,
  onClose,
  devlogProjects = [],
  selectedDevlogProjectId,
  setSelectedDevlogProjectId,
  devlogs,
  selectedDevlogIds,
  setSelectedDevlogIds,
  onConfirm,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);

  // 배경 스크롤 방지
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Escape 키 닫기 + Tab 포커스 트랩
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusableEls = modalRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        const focusArray = Array.prototype.slice.call(
          focusableEls
        ) as HTMLElement[];
        if (focusArray.length === 0) return;

        const firstEl = focusArray[0];
        const lastEl = focusArray[focusArray.length - 1];

        if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        } else if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className='fixed inset-0 bg-gray-100 bg-opacity-80 z-50 flex items-center justify-center'
      role='dialog'
      aria-modal='true'
    >
      {/* 모달 컨테이너 */}
      <div
        ref={modalRef}
        className='bg-white rounded-xl shadow-lg w-full max-w-[500px] p-0'
        onClick={(e) => e.stopPropagation()} // 내부 클릭 시 닫힘 방지
      >
        {/* 헤더 */}
        <div className='px-6 py-5 border-b flex justify-between items-center'>
          <h2 className='text-lg font-bold'>개발일지 선택</h2>
          <button
            aria-label='닫기'
            onClick={onClose}
            className='p-2 rounded hover:bg-gray-100'
          >
            ✕
          </button>
        </div>

        {/* 프로젝트 선택 */}
        {/* <div className='px-6 pt-6'>
          <label className='block text-base font-semibold mb-2'>
            개발일지 프로젝트
          </label>
          <select
            value={selectedDevlogProjectId ?? ''}
            onChange={(e) => setSelectedDevlogProjectId(Number(e.target.value))}
            className='border border-gray-300 rounded-lg p-3 w-full focus:outline-none focus:ring-2 focus:ring-blue-500'
          >
            <option value=''>프로젝트를 선택하세요.</option>
            {devlogProjects.map((proj) => (
              <option key={proj.projectId} value={proj.projectId}>
                {proj.title}
              </option>
            ))}
          </select>
        </div> */}

        {/* 개발일지 카드 목록 */}
        <div className='p-6 max-h-[400px] overflow-y-auto'>
          {devlogs.length === 0 ? (
            <p className='text-sm text-gray-500'>개발일지가 없습니다.</p>
          ) : (
            <div className='grid grid-cols-1 gap-3'>
              {devlogs.map((d) => (
                <div
                  key={d.id}
                  className={`border rounded-lg p-3 flex items-center cursor-pointer transition shadow-sm ${
                    selectedDevlogIds.includes(d.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                  onClick={() => {
                    if (selectedDevlogIds.includes(d.id)) {
                      setSelectedDevlogIds(
                        selectedDevlogIds.filter((id) => id !== d.id)
                      );
                    } else {
                      setSelectedDevlogIds([...selectedDevlogIds, d.id]);
                    }
                  }}
                >
                  <input
                    type='checkbox'
                    checked={selectedDevlogIds.includes(d.id)}
                    onChange={() => undefined}
                    className='mr-3'
                  />
                  <div className='flex-1'>
                    <div className='font-medium'>{d.title}</div>
                    {d.tags && d.tags.length > 0 && (
                      <div className='flex gap-2 mt-1 text-xs text-gray-600 flex-wrap'>
                        {d.tags.map((tag) => (
                          <span
                            key={tag}
                            className='bg-gray-100 px-2 py-1 rounded'
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className='text-xs text-gray-500 ml-4'>
                    {d.createdAt && d.createdAt.substring(0, 10)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className='px-6 py-4 border-t flex justify-end gap-2'>
          <button
            className='px-3 py-2 rounded-lg text-base bg-gray-200 hover:bg-gray-300 transition'
            onClick={onClose}
          >
            취소
          </button>
          <button
            className={`px-4 py-2 rounded-lg text-base text-white transition ${
              selectedDevlogIds.length
                ? 'bg-blue-500 hover:bg-blue-600'
                : 'bg-gray-400 cursor-not-allowed'
            }`}
            onClick={() =>
              selectedDevlogIds.length > 0 && (onConfirm(), onClose())
            }
            disabled={selectedDevlogIds.length === 0}
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
};

export default DevlogSelectModal;
