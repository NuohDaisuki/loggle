import React, { useState, useEffect } from 'react';
import { Button } from '@/components/atoms/Button';
import { IoClose, IoCheckbox, IoSquareOutline } from 'react-icons/io5';
import { FocusTrap } from '@/components/atoms/FocusTrap';
import type { Devlog } from '@/types/retro';

interface DevlogSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedIds: number[]) => void;
  devlogs: Devlog[];
}

export const DevlogSelectModal: React.FC<DevlogSelectModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  devlogs,
}) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const containerRef = FocusTrap(isOpen);

  useEffect(() => {
    const handleModalClose = () => {
      handleClose();
    };

    const container = containerRef.current;
    if (container && isOpen) {
      container.addEventListener('modal-close', handleModalClose);
      return () => {
        container.removeEventListener('modal-close', handleModalClose);
      };
    }
  }, [isOpen]);

  const toggleSelection = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((selectedId) => selectedId !== id)
        : [...prev, id]
    );
  };

  const handleConfirm = () => {
    onConfirm(selectedIds);
    setSelectedIds([]);
    onClose();
  };

  const handleClose = () => {
    setSelectedIds([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className='fixed bg-gray-300/50 inset-0 flex items-center justify-center z-50 p-4'
      onClick={handleClose}
    >
      <div
        ref={containerRef}
        className='bg-white rounded-xl max-w-2xl w-full max-h-[80vh] overflow-hidden'
        role='dialog'
        aria-modal='true'
        aria-labelledby='modal-title'
        onClick={(e) => e.stopPropagation()}
      >
        <div className='p-6 border-b'>
          <div className='flex items-center justify-between'>
            <h2 className='text-xl font-bold text-base-foreground'>
              개발일지 선택
            </h2>
            <button
              onClick={handleClose}
              className='p-2 hover:bg-base-muted-30 rounded-lg'
            >
              <IoClose className='w-5 h-5' />
            </button>
          </div>
          <p className='text-base-muted mt-2'>
            회고에 포함할 개발일지를 선택하세요 (복수 선택 가능)
          </p>
        </div>

        <div className='p-6 overflow-y-auto max-h-96'>
          {devlogs.length === 0 ? (
            <div className='text-center py-8'>
              <div className='text-4xl mb-4'>📝</div>
              <p className='text-base-muted'>선택 가능한 개발일지가 없습니다</p>
            </div>
          ) : (
            <div className='space-y-3'>
              {devlogs.map((devlog) => (
                <div
                  key={devlog.id}
                  className='border border-base-muted rounded-lg p-4 hover:bg-base-muted-30 cursor-pointer transition-colors'
                  onClick={() => toggleSelection(devlog.id)}
                >
                  <div className='flex items-start gap-3'>
                    <div className='mt-1'>
                      {selectedIds.includes(devlog.id) ? (
                        <IoCheckbox className='w-5 h-5 text-primary' />
                      ) : (
                        <IoSquareOutline className='w-5 h-5 text-base-muted' />
                      )}
                    </div>
                    <div className='flex-1'>
                      <h3 className='font-medium text-base-foreground mb-2'>
                        {devlog.title}
                      </h3>
                      {devlog.tags.length > 0 && (
                        <div className='flex flex-wrap gap-2'>
                          {devlog.tags.map((tag, index) => (
                            <span
                              key={index}
                              className='px-2 py-1 bg-primary-bg text-primary text-xs rounded-full'
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className='p-6 border-t flex justify-end gap-3'>
          <Button color='muted' onClick={handleClose}>
            취소
          </Button>
          <Button
            color='primary'
            onClick={handleConfirm}
            disabled={selectedIds.length === 0}
          >
            선택 완료 ({selectedIds.length}개)
          </Button>
        </div>
      </div>
    </div>
  );
};
